# Gestion des clubs et des activités parauniversitaires

Guide des processus, audit du code et installation MySQL · 15 décembre 2026

## Quel projet lancer

Sur ce poste, l’application utilise **MySQL 8.0.41** sur le port **3307**. Dans VS Code, ouvrez **`Gestion-Clubs-Etudiants`** et utilisez `Ctrl+Maj+B` pour lancer la tâche **Lancer le projet complet (Laravel + MySQL)**. Depuis PowerShell, exécutez la commande suivante dans le dossier **`Gestion-Clubs-Etudiants`**. Le portail est accessible sur `http://127.0.0.1:8000`.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\Lancer-Projet.ps1
```

Le dossier **`Gestion-Clubs-Etudiants`** contient la branche locale `complet`. Il réunit les comptes, les clubs, les adhésions, les bureaux, les activités, les réservations et les scripts SQL. Le `README.md` contient des marqueurs de conflit Git. [Routes du projet](../routes/web.php) · [README du projet](../README.md)

Le PDF de l’ENSET définit le périmètre académique, dont le suivi des bureaux et des mandats, le calendrier, la réservation, les statistiques, la production de documents et l’archivage. La capture de l’énoncé précise l’ordre des quatre étapes de validation et le passage du dossier papier. Le fonctionnement décrit ci-dessous correspond au code de la copie complète. Les décisions proposées pour la présidence et pour la mise en service sont signalées comme telles.

React affiche les formulaires et tableaux transmis par Laravel via Inertia. Laravel contrôle le compte, le rôle, les permissions et le périmètre métier. MySQL conserve les données et exécute les procédures et déclencheurs du module Activités. [Routes des clubs](../routes/clubs.php) · [Routes des activités](../routes/activites.php) · [Procédures et déclencheurs](../database/sql/conception_bdd/02_triggers_procedures_views.sql)

## Les espaces du site

| Profil | Actions et pages principales |
| --- | --- |
| Visiteur | Accueil, inscription étudiante, connexion et demande de réinitialisation du mot de passe. |
| Étudiant (`ETUDIANT`) | Annuaire `/clubs`, fiches de club, calendrier `/calendrier`, historique `/historique` et suivi de ses adhésions dans `/etudiant/mes-clubs`. |
| Membre du bureau d’un club (`BUREAU_CLUB`) | Tableau de bord `/president/dashboard`, candidatures et postes dans `/president/membres`, nouvelle demande d’activité et dépôt du bilan. Les actions dépendent des permissions et du rattachement au club. |
| Marraine ou parrain (`MARRAINE_PARRAIN`) | `/parrain/mon-club` pour examiner les demandes des clubs encadrés, saisir une décision et viser leurs bilans. |
| Membre de l’ADE (`MEMBRE_ADE`) | `/ade/coordination` pour consulter les demandes visées par le parrain et enregistrer un avis. `/ade/bureau` pour gérer les fonctions de l’ADE et consulter les mandats. |
| Responsable de la Vie Estudiantine (`RESPONSABLE_VIE_ESTUDIANTINE`) | Réception du dossier papier et transmission à la direction. Accès à la gestion des clubs, des mandats et des salles selon les permissions. |
| Vice-Directeur (`VICE_DIRECTEUR`) | Gestion des réservations et signature à l’étape finale. |
| Secrétaire Générale (`SECRETAIRE_GENERALE`) | Seconde signature à l’étape finale et consultation des dossiers et de l’historique institutionnel. |
| Administrateur système (`ADMIN`) | Comptes, activation et désactivation, rôles, permissions, affectations aux bureaux et journal d’audit. Les étapes de décision sont réservées aux profils du circuit. |

L’inscription publique crée un compte étudiant. À la connexion, `/dashboard` redirige vers l’espace du rôle. Les utilisateurs actifs peuvent gérer leur profil et marquer leurs notifications comme lues. L’administrateur crée et affecte les rôles globaux. Le journal enregistre notamment les décisions et certaines actions de gestion, ainsi que des refus d’accès. [Routes d’accès](../routes/web.php) · [Inscription](../app/Http/Controllers/Auth/RegisteredUserController.php) · [Gestion des comptes](../app/Http/Controllers/Admin/UserManagementController.php)

Les adresses des comptes de la Vie Estudiantine, du Vice-Directeur, de la Secrétaire Générale et de l’administration système sont en lecture seule dans **Mon Profil**. L’administrateur système peut les modifier depuis **Utilisateurs**. La modification est inscrite dans le journal d’audit. [Profil](../app/Http/Controllers/ProfileController.php) · [Gestion des comptes](../app/Http/Controllers/Admin/UserManagementController.php)

## Clubs, adhésions et bureaux

1. Dans **Contrôle administratif**, le responsable habilité crée le club, renseigne sa marraine ou son parrain et gère son statut. L’administration crée aussi les mandats et les postes. Le mandat courant détermine les bureaux et les adhésions que le site traite comme actuels.
2. L’étudiant consulte l’annuaire et postule à un club actif. La demande passe à `EN_ATTENTE`. Le bureau la valide ou la refuse. Le bureau peut aussi ajouter directement un étudiant et modifier l’état d’une adhésion. L’étudiant peut quitter son club. L’adhésion est alors expirée et reste dans l’historique.
3. Le bureau attribue une fonction à un étudiant dont l’adhésion est validée pour le mandat courant. En retirant la fonction seule, l’étudiant reste membre du club. Le départ du club ou l’expiration de l’adhésion clôture également le poste de bureau en cours.
4. La fiche club présente le bureau et les anciens mandats. Le bureau de l’ADE suit ses propres affectations dans `membres_ade` et dispose d’une page dédiée.

[Gestion des clubs et des mandats](../app/Services/Clubs/ServiceClubs.php) · [Adhésions et affectations](../app/Services/Clubs/ServiceMembres.php) · [Fiches et bureaux](../app/Services/Clubs/LecturesClubs.php)

## Comment gérer les présidents de club

1. Dans **Administration système → Utilisateurs**, ouvrez le compte de l’étudiant et choisissez **Membre de Bureau de Club** comme rôle.
2. Sélectionnez le club et le poste **Président**. Le formulaire affiche le mandat courant. Le serveur exige une adhésion validée dans le même club et le même mandat avant d’enregistrer le rôle et l’affectation.
3. Si le poste est occupé, confirmez le remplacement. Le serveur clôture la présidence précédente, conserve sa date de fin et inscrit le transfert dans le journal d’audit. Si le titulaire sortant ne possède aucune autre affectation active, le compte revient au rôle étudiant.
4. Le bureau soumet les activités de son club. Si un membre appartient à plusieurs bureaux, il choisit le club actif dans l’en-tête. Le serveur contrôle le rattachement au club concerné avant d’autoriser la soumission ou la gestion d’une demande.

Le rôle `BUREAU_CLUB` figure dans `utilisateurs.role_id`. Le poste `PRES` et le rattachement au club pour le mandat figurent dans `membres_bureau_club`. La présidence est contrôlée par le service Laravel quand elle est attribuée dans le portail. La base comporte une seule affectation par étudiant, club et mandat, et le journal retrace les modifications en cours de mandat. [Gestion des comptes](../app/Http/Controllers/Admin/UserManagementController.php) · [Attribution des postes](../app/Services/Clubs/ServiceMembres.php) · [Périmètre](../app/Services/Activites/Perimetre.php)

## De la proposition à l’archivage

| Moment | Acteur et action dans le site | Résultat enregistré |
| --- | --- | --- |
| Proposition | Le bureau ouvre **Nouvelle activité** et saisit titre, type, date, créneau, description, participants et budget. Une salle et des notes logistiques peuvent être demandées. | Numéro `ACT-AAAA-NNNN`, enregistrement initial puis statut `EN_ATTENTE_PARRAIN`. Une salle choisie crée une réservation `DEMANDEE`. |
| 1. Visa initial | La marraine ou le parrain consulte le dossier de son club et accepte, refuse ou demande une modification. | Une acceptation donne `VALIDEE_PARRAIN` et rend la demande visible à l’ADE. |
| 2. Information de l’ADE | L’ADE reçoit la demande visée par le parrain, accuse réception et peut saisir une observation. | L’accusé de réception donne `AVIS_ADE_ENVOYE`. Le responsable peut alors traiter le dépôt papier. |
| 3. Dépôt papier | Le club dépose le dossier dans la boîte d’activités et remet un exemplaire papier au responsable. Dans le site, le responsable confirme le dépôt et saisit le numéro de boîte. | MySQL enregistre le dépôt, puis passe immédiatement de `DEPOSEE_BOITE_ACTIVITES` à `TRANSMISE_VICE_DIRECTEUR` dans la même procédure. |
| 4. Réservation et validation | Le Vice-Directeur ou le responsable habilité traite la réservation. Le Vice-Directeur et la Secrétaire Générale rendent chacun leur décision. | Le Vice-Directeur doit traiter toute réservation encore `DEMANDEE` avant de valider. Deux avis favorables sont nécessaires pour `VALIDEE_DEFINITIVE`. |
| Réalisation | Une fois l’activité terminée, le bureau dépose le compte rendu, le nombre de participants réels, les dépenses et, éventuellement, un PDF. | Une activité validée définitivement passe à `REALISEE`. |
| Archivage | La marraine ou le parrain vise le bilan. | L’activité passe à `ARCHIVEE` et reste consultable dans l’historique. |

La réservation vérifie la disponibilité, la capacité et le créneau de la salle. Un chevauchement avec une réservation confirmée bloque la confirmation d’une nouvelle réservation dans la même salle. Un refus de l’activité ou son annulation libère les réservations associées. En cas de retour `A_REVOIR`, le statut revient à `EN_ATTENTE_PARRAIN`. Le formulaire actuel ne permet pas de corriger et de soumettre à nouveau le même dossier. Lors d’une validation, le dossier apparaît dans l’espace de l’acteur suivant et la décision reste consultable dans l’historique. [Traitement des activités](../app/Services/Activites/ServiceActivites.php) · [Réservations](../app/Services/Activites/ServiceReservations.php) · [Transitions SQL](../database/sql/conception_bdd/02_triggers_procedures_views.sql)

Le calendrier commun affiche aussi des activités encore en cours d’instruction, signalées comme planifiées. Le tableau de bord du bureau suit les demandes et des indicateurs de son club. Les fiches, le registre et l’historique donnent accès aux informations et aux bilans. La production automatique complète des demandes, affiches et autorisations imprimables reste à intégrer. [Lectures du calendrier, des fiches et de l’historique](../app/Services/Activites/LecturesActivites.php) · [Formulaire de proposition](../resources/js/Pages/President/NouvelleActivite.jsx)

## Connexion à MySQL sur Windows

La copie complète contient les scripts métier. Sur une nouvelle copie, `.env.example` sélectionne SQLite par défaut. Le pilote `pdo_mysql` est présent avec le PHP de XAMPP. Ce poste utilise une instance MySQL 8.0.41 dédiée au projet sur le port 3307, et MariaDB utilise le port 3306. Adaptez le port à votre instance si vous installez le projet sur une autre machine. [Configuration Laravel de la base](https://laravel.com/php/docs/12.x/database)

1. Ouvrez PowerShell dans `Gestion-Clubs-Etudiants/`. Vérifiez la disponibilité de PHP, de Composer, de Node.js et de `pdo_mysql`. Si seul le PHP de XAMPP est installé, ajoutez-le au `PATH` de ce terminal.

   ```powershell
   $env:Path = 'C:\xampp\php;' + $env:Path
   php -v
   php -m | Select-String pdo_mysql
   ```

2. Pour une installation neuve, installez les dépendances si elles manquent (`composer install` et `npm ci`). Si `.env` est absent, créez-le avec `Copy-Item .env.example .env` puis lancez `php artisan key:generate`. Dans `.env`, renseignez la connexion de l’application. `3306` est un exemple. Remplacez le port, le compte et le mot de passe par vos paramètres MySQL locaux. Supprimez un éventuel `DB_URL` obsolète qui pointe vers une autre connexion.

   ```dotenv
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=enset_parauniv_db
   DB_USERNAME=gestion_clubs
   DB_PASSWORD="votre_mot_de_passe_mysql"
   ```

3. Pour une **base locale de démonstration vide**, ouvrez le client MySQL depuis ce même dossier avec un compte d’installation autorisé à créer les tables, routines, vues et déclencheurs. L’exécutable `mysql.exe` se trouve aussi dans le dossier `bin` de MySQL Server si `mysql` est absent du `PATH`.

   ```powershell
   mysql --protocol=TCP -h 127.0.0.1 -P 3306 -u COMPTE_INSTALLATION -p --default-character-set=utf8mb4
   ```

   Dans le client MySQL, exécutez les commandes suivantes dans l’ordre. `01_schema.sql` cible `enset_parauniv_db` par son nom et contient des `DROP TABLE`. Sur une base avec des données, préparez une migration et une sauvegarde avant toute intervention. `03_seed_data.sql` crée les comptes et dossiers factices pour la démo. [Exécution d’un script avec le client MySQL](https://dev.mysql.com/doc/refman/8.0/en/mysql-batch-commands.html)

   ```sql
   SELECT VERSION();
   SOURCE database/sql/conception_bdd/01_schema.sql
   SOURCE database/sql/conception_bdd/02_triggers_procedures_views.sql
   SOURCE database/sql/conception_bdd/03_seed_data.sql
   ```

4. Revenez dans PowerShell. Le compte de `.env` doit disposer des droits de migration pour cette installation locale et des droits d’utilisation des tables et procédures nécessaires à l’application. Exécutez les migrations Laravel **après l’import**. Elles complètent le schéma avec les tables techniques (sessions, cache, files d’attente, réinitialisations) et ajoutent `email_verified_at` si la colonne est absente. Sur une base de démonstration, les comptes SQL existent déjà. Pour compléter les permissions et comptes de test Laravel, exécutez au besoin `php artisan db:seed --class=RbacSeeder`. Ce seeder réinitialise les comptes de démonstration connus, y compris leur mot de passe.

   ```powershell
   php artisan config:clear
   php artisan migrate
   php artisan migrate:status
   php artisan db:show
   ```

5. Lancez `php artisan storage:link` si le lien `public/storage` est absent et que vous souhaitez ouvrir les PDF de bilan stockés publiquement par la version actuelle. Lancez `npm run build`, puis `php artisan serve`. Si Vite échoue sur la lecture de son fichier de configuration dans cet environnement Windows, la commande `npm run build -- --configLoader native` a réussi pendant l’audit. Pour vérifier le parcours, connectez-vous avec un compte de bureau de démonstration, créez une activité future et suivez-la jusqu’à la double validation. Les adresses de démonstration figurent dans `03_seed_data.sql`. [Jeu de données](../database/sql/conception_bdd/03_seed_data.sql) · [Guide existant du module Activités](module-activites-reservations.md)

## Problèmes à traiter avant le rendu

| Priorité | Constat vérifié | Correction conseillée |
| --- | --- | --- |
| Haute | `php artisan migrate` seul sur une base MySQL vide crée les tables Laravel, clubs et membres. Les six tables du module Activités proviennent des scripts SQL. Le premier audit avait aussi reproduit l’erreur `1054` du seeder sur `utilisateurs.email_verified_at`. | La migration d’alignement ajoutée corrige l’erreur du seeder. Suivre l’ordre import SQL puis migrations Laravel pour utiliser les deux modules. [Migrations](../database/migrations) · [Schéma](../database/sql/conception_bdd/01_schema.sql) |
| Corrigé dans le portail | L’attribution du rôle bureau demandait auparavant une seconde opération pour associer le compte au club. | Le formulaire enregistre le rôle, le club, le poste et le mandat ensemble. Le transfert de présidence est explicite et journalisé. [Service des membres](../app/Services/Clubs/ServiceMembres.php) · [Périmètre](../app/Services/Activites/Perimetre.php) |
| Haute | La fiche d’activité transmet aux comptes connectés le budget, les commentaires de validation et le bilan sans contrôle de visibilité du dossier par statut ou par profil. Les PDF de bilan sont stockés sur le disque `public`. | Fixer les règles de consultation de ces données. Si elles sont internes aux personnes qui traitent le dossier, filtrer les champs côté Laravel et servir les pièces depuis un stockage privé après contrôle d’accès. [Fiche d’activité](../app/Services/Activites/LecturesActivites.php) · [Dépôt des bilans](../app/Http/Controllers/Activites/EspacePresidentController.php) |
| Haute | La création d’activité ne prend pas d’affiche ou de demande imprimable en pièce jointe. Le retour « À revoir » n’a pas de parcours de modification et de nouvelle soumission. | Ajouter un circuit de correction sur le même dossier avec conservation des décisions, un dépôt d’affiche et la génération des documents demandés. [Routes des activités](../routes/activites.php) · [Soumission](../app/Http/Controllers/Activites/EspacePresidentController.php) |
| Moyenne | Le Vice-Directeur peut valider après un refus de salle, car le contrôle regarde les réservations encore en attente. | Préciser le traitement d’une salle refusée selon les besoins de l’activité. [Conditions de validation](../app/Services/Activites/ServiceActivites.php) |
| Moyenne | Le statut « réalisée » est écrit avant l’enregistrement du PDF facultatif. En cas d’échec du dépôt, l’activité peut rester réalisée sans le fichier et une nouvelle soumission du bilan est bloquée par son statut. | Coordonner les écritures du bilan et de sa pièce jointe et permettre une reprise contrôlée en cas d’échec. [Dépôt du bilan](../app/Http/Controllers/Activites/EspacePresidentController.php) |
| Moyenne | La route `/dashboard` déclare le middleware `verified`, mais le modèle `User` n’implémente pas le contrat Laravel `MustVerifyEmail`. L’inscription accepte une adresse électronique de tout domaine. | Si l’établissement impose la vérification des adresses ou un domaine académique, appliquer cette règle dans l’inscription et aux routes métier après avoir aligné le schéma MySQL. [Modèle utilisateur](../app/Models/User.php) · [Inscription](../app/Http/Controllers/Auth/RegisteredUserController.php) · [Routes](../routes/web.php) |
| Moyenne | Le PDF demande un tableau de bord des activités réalisées et des prix. Le site affiche déjà des indicateurs par club et dispose de vues SQL, mais la saisie des prix et un tableau global dédié ne sont pas reliés aux routes actuelles. | Ajouter les renseignements nécessaires et relier les indicateurs attendus à un espace de consultation autorisé. [Routes](../routes/web.php) · [Vues SQL](../database/sql/conception_bdd/02_triggers_procedures_views.sql) |
| Moyenne | Le README contient des marqueurs de fusion. | Publier une procédure d’installation cohérente avec la branche `complet`. [README du projet](../README.md) |

## Vérifications effectuées et recette

| Vérification | Résultat de l’audit |
| --- | --- |
| Dossier parent `feature/auth-rbac` | 37 tests réussis, 159 assertions. |
| Copie complète, configuration PHP de test par défaut | 44 tests réussis sur 54, 221 assertions. Les 10 tests d’activités sont ignorés sur SQLite. |
| MySQL 8.0.41 temporaire | Imports `01` à `03`, quatre migrations Laravel, puis 10 tests d’activités réussis sur 10, 60 assertions. Les requêtes de `04_requetes_test.sql` ont également été exécutées. |
| Installation MySQL avec migrations seules | Installation technique réussie et absence confirmée des tables d’activités. Après import SQL, l’échec de `RbacSeeder` a été reproduit sur une base temporaire. |
| Interface de la copie complète | Compilation Vite réussie avec le chargeur natif. Vérification des écrans par lecture des routes, contrôleurs et composants, sans parcours manuel complet dans le navigateur. |

Pour la recette, suivre une adhésion de la candidature au retrait, puis une activité du visa du parrain à l’archivage. Vérifier aussi une salle déjà réservée, une validation finale avec une seule signature et l’accès à un dossier depuis un compte d’un autre club. Tester les corrections de présidence avec deux clubs, un président sortant, un président entrant et un étudiant sans fonction.

Les essais du premier audit ont utilisé une instance MySQL temporaire. La configuration locale a depuis été basculée sur MySQL. Les fichiers SQLite précédents sont conservés et la nouvelle base utilise le jeu de données de démonstration MySQL.
