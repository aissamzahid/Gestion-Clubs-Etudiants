<?php

namespace App\Services\Activites;

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lectures pour les pages React : chaque méthode renvoie les props d'une page,
 * avec les mêmes champs que les données de démonstration de l'interface.
 */
class LecturesActivites
{
    public function __construct(
        private readonly Perimetre $perimetre,
        private readonly ServiceReservations $reservations,
    ) {
    }

    private ?bool $baseDisponible = null;

    /**
     * Vrai si le schéma de Mustapha (enset_parauniv_db) est importé.
     * Sinon (ex. tests SQLite d'Abdessamad, qui ne créent que les tables d'authentification),
     * les pages s'affichent vides au lieu de provoquer une erreur SQL.
     */
    private function baseDisponible(): bool
    {
        return $this->baseDisponible ??= Schema::hasTable('activites')
            && Schema::hasTable('clubs')
            && Schema::hasTable('reservations_salles');
    }

    // ------------------------------------------------------------------
    // Requêtes de base
    // ------------------------------------------------------------------

    private const SELECT_ACTIVITE = <<<'SQL'
        SELECT a.id, a.code_demande, a.titre, a.description, a.objectif, a.date_debut, a.date_fin,
               a.nb_participants_estime, a.nb_participants_reel, a.budget_estime, a.cout_reel,
               a.statut_workflow, a.numero_boite_depot, a.bilan_activite, a.date_soumission,
               a.created_at, a.updated_at, a.club_id, a.soumise_par_id,
               c.nom AS club_nom, c.sigle AS club_sigle, ta.libelle AS type_libelle, m.libelle AS mandat,
               CONCAT(u.prenom, ' ', u.nom) AS soumis_par,
               (SELECT CONCAT(e.prenom, ' ', e.nom)
                  FROM membres_bureau_club mbc
                  JOIN etudiants e ON e.id = mbc.etudiant_id
                  JOIN postes p ON p.id = mbc.poste_id
                 WHERE mbc.club_id = a.club_id AND mbc.mandat_id = a.mandat_id AND mbc.est_actif = 1 AND p.code = 'PRES'
                 ORDER BY mbc.id LIMIT 1) AS president,
               (SELECT GROUP_CONCAT(CONCAT(s.code_salle, ' — ', s.nom, ' (', s.capacite, ' places)') SEPARATOR ', ')
                  FROM reservations_salles r JOIN salles s ON s.id = r.salle_id
                 WHERE r.activite_id = a.id AND r.statut = 'CONFIRMEE') AS salles_confirmees,
               (SELECT GROUP_CONCAT(s.nom SEPARATOR ', ')
                  FROM reservations_salles r JOIN salles s ON s.id = r.salle_id
                 WHERE r.activite_id = a.id AND r.statut = 'DEMANDEE') AS salles_demandees,
               (SELECT r.notes FROM reservations_salles r
                 WHERE r.activite_id = a.id ORDER BY r.id LIMIT 1) AS logistique,
               (SELECT d.chemin_fichier FROM documents_activite d
                 WHERE d.activite_id = a.id AND d.type_document = 'BILAN_FINAL'
                 ORDER BY d.id DESC LIMIT 1) AS fichier_bilan
          FROM activites a
          JOIN clubs c           ON c.id = a.club_id
          JOIN types_activite ta ON ta.id = a.type_activite_id
          JOIN mandats m         ON m.id = a.mandat_id
          JOIN utilisateurs u    ON u.id = a.soumise_par_id
        SQL;

    /** @return list<object> */
    private function activites(string $where = '1 = 1', array $bindings = [], string $orderBy = 'a.date_debut'): array
    {
        return DB::select(self::SELECT_ACTIVITE." WHERE {$where} ORDER BY {$orderBy}", $bindings);
    }

    /** Décisions des activités données, groupées par activité (ordre chronologique) */
    private function decisions(array $activiteIds): array
    {
        if (! $activiteIds) {
            return [];
        }
        $marqueurs = implode(',', array_fill(0, count($activiteIds), '?'));
        $lignes = DB::select(
            "SELECT va.activite_id, va.etape, va.decision, va.commentaire, va.date_decision,
                    CONCAT(u.prenom, ' ', u.nom) AS validateur
               FROM validations_activite va
               JOIN utilisateurs u ON u.id = va.validateur_id
              WHERE va.activite_id IN ({$marqueurs})
              ORDER BY va.date_decision, va.id",
            array_values($activiteIds)
        );

        $parActivite = [];
        foreach ($lignes as $l) {
            $parActivite[$l->activite_id][] = $l;
        }

        return $parActivite;
    }

    /** Dernière décision d'une étape (ou null) */
    private function derniere(array $decisions, string ...$etapes): ?object
    {
        $trouvee = null;
        foreach ($decisions as $d) {
            if (in_array($d->etape, $etapes, true)) {
                $trouvee = $d;
            }
        }

        return $trouvee;
    }

    private function lieu(object $a): string
    {
        if ($a->salles_confirmees) {
            return $a->salles_confirmees;
        }
        if ($a->salles_demandees) {
            return $a->salles_demandees.' (demandée)';
        }

        return 'Lieu à définir';
    }

    private function visa(?object $d, string $parDefaut): string
    {
        if (! $d) {
            return $parDefaut;
        }
        $texte = $d->validateur.' — '.(Workflow::LIBELLES_DECISIONS[$d->decision] ?? $d->decision);

        return $d->commentaire ? $texte.' : '.$d->commentaire : $texte;
    }

    /** Message de conflit de salle pour une activité (ou null) */
    private function conflitSalle(object $a): ?string
    {
        $resas = DB::select(
            'SELECT id, salle_id, date_debut, date_fin FROM reservations_salles
              WHERE activite_id = ? AND statut IN (\'DEMANDEE\', \'CONFIRMEE\')',
            [$a->id]
        );

        foreach ($resas as $r) {
            foreach ($this->reservations->conflits((int) $r->salle_id, $r->date_debut, $r->date_fin, (int) $r->id) as $c) {
                if ((int) $c->activite_id !== (int) $a->id) {
                    return $this->reservations->messageConflit($c);
                }
            }
        }

        return null;
    }

    // ------------------------------------------------------------------
    // Espace Président (bureau du club)
    // ------------------------------------------------------------------

    public function tableauDeBordPresident(User $user): array
    {
        if (! $this->baseDisponible()) {
            return ['club' => null, 'kpis' => null, 'mesDemandes' => []];
        }
        $club = $this->perimetre->clubDuBureau($user->id);
        if (! $club) {
            return ['club' => null, 'kpis' => null, 'mesDemandes' => []];
        }

        $activites = $this->activites('a.club_id = ? AND m.est_courant = 1', [$club->id], 'a.date_debut DESC');
        $decisions = $this->decisions(array_map(fn ($a) => $a->id, $activites));

        $mesDemandes = array_map(function ($a) use ($decisions) {
            $s = $a->statut_workflow;
            $derniere = $this->derniere($decisions[$a->id] ?? [], ...array_keys(Workflow::DECISIONS));
            $aModifier = $s === 'EN_ATTENTE_PARRAIN' && $derniere?->decision === 'A_REVOIR';

            return [
                'id' => (int) $a->id,
                'code' => $a->code_demande,
                'titre' => $a->titre,
                'date' => Format::date($a->date_debut),
                'lieu' => $this->lieu($a),
                'budget' => Format::mad($a->budget_estime),
                'etapeActuelle' => $aModifier
                    ? 'Modification demandée : '.$derniere->commentaire
                    : Workflow::libelle($s).($s === 'REFUSEE' && $derniere?->commentaire ? ' — '.$derniere->commentaire : ''),
                'progression' => Workflow::progression($s),
                'statut' => match (true) {
                    $aModifier => 'a_modifier',
                    in_array($s, Workflow::VALIDES, true) => 'valide',
                    in_array($s, ['REFUSEE', 'ANNULEE'], true) => 'refuse',
                    default => 'en_cours',
                },
                'peutAnnuler' => in_array($s, Workflow::ANNULABLES, true),
            ];
        }, $activites);

        $kpis = DB::selectOne(
            "SELECT
                (SELECT COUNT(*) FROM adhesions ad JOIN mandats m ON m.id = ad.mandat_id
                  WHERE ad.club_id = ? AND m.est_courant = 1 AND ad.statut = 'VALIDEE') AS membres,
                (SELECT COUNT(*) FROM adhesions ad JOIN mandats m ON m.id = ad.mandat_id
                  WHERE ad.club_id = ? AND m.est_courant = 1 AND ad.statut = 'EN_ATTENTE') AS candidatures,
                (SELECT COUNT(*) FROM activites a JOIN mandats m ON m.id = a.mandat_id
                  WHERE a.club_id = ? AND m.est_courant = 1
                    AND a.statut_workflow IN ('VALIDEE_DEFINITIVE', 'REALISEE', 'ARCHIVEE')) AS validees,
                (SELECT COALESCE(SUM(a.budget_estime), 0) FROM activites a JOIN mandats m ON m.id = a.mandat_id
                  WHERE a.club_id = ? AND m.est_courant = 1
                    AND a.statut_workflow NOT IN ('REFUSEE', 'ANNULEE', 'BROUILLON')) AS budget_engage,
                (SELECT COUNT(*) FROM activites a
                  WHERE a.club_id = ? AND a.statut_workflow = 'VALIDEE_DEFINITIVE' AND a.date_fin <= NOW()) AS bilans_a_deposer",
            [$club->id, $club->id, $club->id, $club->id, $club->id]
        );

        return [
            'club' => ['id' => (int) $club->id, 'nom' => $club->nom, 'sigle' => $club->sigle, 'poste' => $club->poste],
            'kpis' => [
                'membres' => (int) $kpis->membres,
                'candidatures' => (int) $kpis->candidatures,
                'validees' => (int) $kpis->validees,
                'budgetEngage' => Format::mad($kpis->budget_engage),
                'demandes' => count($mesDemandes),
                'bilansADeposer' => (int) $kpis->bilans_a_deposer,
            ],
            'mesDemandes' => $mesDemandes,
        ];
    }

    public function formulaireNouvelleActivite(User $user): array
    {
        if (! $this->baseDisponible()) {
            return ['club' => null, 'types' => [], 'salles' => []];
        }
        $club = $this->perimetre->clubDuBureau($user->id);

        $parrain = $club ? DB::selectOne(
            "SELECT CONCAT(IF(mp.type_encadrant = 'MARRAINE', 'Marraine ', 'Parrain '), 'Pr. ', mp.prenom, ' ', mp.nom) AS nom
               FROM clubs c JOIN marraines_parrains mp ON mp.id = c.marraine_parrain_id
              WHERE c.id = ?",
            [$club->id]
        )?->nom : null;

        return [
            'club' => $club ? ['id' => (int) $club->id, 'nom' => $club->nom, 'parrain' => $parrain] : null,
            'types' => DB::select('SELECT id, libelle FROM types_activite ORDER BY libelle'),
            'salles' => DB::select(
                'SELECT id, code_salle, nom, capacite FROM salles WHERE est_disponible = 1 ORDER BY capacite DESC, nom'
            ),
        ];
    }

    public function bilansPresident(User $user): array
    {
        if (! $this->baseDisponible()) {
            return ['club' => null, 'bilans' => []];
        }
        $club = $this->perimetre->clubDuBureau($user->id);
        if (! $club) {
            return ['club' => null, 'bilans' => []];
        }

        $activites = $this->activites(
            "a.club_id = ? AND (a.statut_workflow IN ('REALISEE', 'ARCHIVEE')
                OR (a.statut_workflow = 'VALIDEE_DEFINITIVE' AND a.date_fin <= NOW()))",
            [$club->id],
            'a.date_debut DESC'
        );

        return [
            'club' => ['id' => (int) $club->id, 'nom' => $club->nom],
            'bilans' => array_map(fn ($a) => [
                'id' => (int) $a->id,
                'activite' => $a->titre,
                'date' => Format::date($a->date_debut),
                'statut' => match ($a->statut_workflow) {
                    'VALIDEE_DEFINITIVE' => 'À déposer',
                    'REALISEE' => 'En attente de visa Parrain',
                    default => 'Visé & Archivé',
                },
                'fichierPdf' => $a->fichier_bilan ? basename($a->fichier_bilan) : '',
                'resume' => $a->bilan_activite
                    ? sprintf('%d participants • Dépenses : %s — %s', $a->nb_participants_reel, Format::mad($a->cout_reel), $a->bilan_activite)
                    : '',
            ], $activites),
        ];
    }

    // ------------------------------------------------------------------
    // Étape 1 : Parrain / Marraine
    // ------------------------------------------------------------------

    public function espaceParrain(User $user): array
    {
        if (! $this->baseDisponible()) {
            return ['clubs' => [], 'demandes' => [], 'bilans' => [], 'membres' => []];
        }
        $clubIds = $user->isAdmin()
            ? array_map(fn ($c) => (int) $c->id, DB::select('SELECT id FROM clubs ORDER BY nom'))
            : $this->perimetre->clubsDuParrain($user->id);

        if (! $clubIds) {
            return ['clubs' => [], 'demandes' => [], 'bilans' => [], 'membres' => []];
        }

        $in = implode(',', array_fill(0, count($clubIds), '?'));
        $clubs = DB::select(
            "SELECT c.id, c.nom, c.sigle, c.description,
                    (SELECT CONCAT(e.prenom, ' ', e.nom) FROM membres_bureau_club mbc
                       JOIN etudiants e ON e.id = mbc.etudiant_id
                       JOIN postes p ON p.id = mbc.poste_id
                       JOIN mandats m ON m.id = mbc.mandat_id AND m.est_courant = 1
                      WHERE mbc.club_id = c.id AND mbc.est_actif = 1 AND p.code = 'PRES'
                      ORDER BY mbc.id LIMIT 1) AS president
               FROM clubs c WHERE c.id IN ({$in}) ORDER BY c.nom",
            $clubIds
        );

        // Demandes : en attente du parrain + déjà traitées par lui (mandat courant)
        $activites = $this->activites(
            "a.club_id IN ({$in}) AND m.est_courant = 1 AND a.statut_workflow <> 'BROUILLON'",
            $clubIds,
            "a.statut_workflow = 'EN_ATTENTE_PARRAIN' DESC, a.date_debut"
        );
        $decisions = $this->decisions(array_map(fn ($a) => $a->id, $activites));

        $peutStatuer = $user->hasRole(Role::MARRAINE_PARRAIN);
        $demandes = array_map(function ($a) use ($decisions, $peutStatuer) {
            $d1 = $this->derniere($decisions[$a->id] ?? [], Workflow::ETAPE_1);
            $s = $a->statut_workflow;

            return [
                'id' => (int) $a->id,
                'code' => $a->code_demande,
                'club' => $a->club_sigle,
                'titre' => $a->titre,
                'date' => Format::date($a->date_debut),
                'lieu' => $this->lieu($a),
                'budget' => Format::mad($a->budget_estime),
                'description' => $a->description,
                'statut' => match (true) {
                    $s === 'EN_ATTENTE_PARRAIN' && $d1?->decision === 'A_REVOIR' => 'À modifier',
                    $s === 'EN_ATTENTE_PARRAIN' => 'En attente',
                    $s === 'REFUSEE' && $d1?->decision === 'REFUSEE' => 'Refusée',
                    $s === 'ANNULEE' => 'Annulée',
                    default => 'Acceptée',
                },
                'etape' => Workflow::libelle($s),
                'remarque' => $d1?->commentaire ?? '',
                'peutStatuer' => $peutStatuer && $s === 'EN_ATTENTE_PARRAIN',
            ];
        }, $activites);

        $bilans = array_map(fn ($a) => [
            'id' => (int) $a->id,
            'activite' => $a->titre,
            'club' => $a->club_sigle,
            'date' => Format::date($a->date_debut),
            'depenses' => Format::mad($a->cout_reel).' / '.Format::mad($a->budget_estime),
            'resume' => sprintf('%d participants — %s', $a->nb_participants_reel, $a->bilan_activite),
            'fichier' => $a->fichier_bilan,
            'statut' => $a->statut_workflow === 'REALISEE' ? 'À viser' : 'Visé',
            'peutViser' => $peutStatuer && $a->statut_workflow === 'REALISEE',
        ], $this->activites(
            "a.club_id IN ({$in}) AND a.statut_workflow IN ('REALISEE', 'ARCHIVEE')",
            $clubIds,
            "a.statut_workflow = 'REALISEE' DESC, a.date_debut DESC"
        ));

        // Bureau du club (vue v_trombinoscope_clubs de Mustapha), mandat courant
        $membres = array_map(fn ($m) => [
            'id' => $m->etudiant_id.'-'.$m->club_id,
            'nom' => $m->prenom.' '.$m->nom,
            'role' => $m->poste,
            'filiere' => $m->filiere.' — '.$m->niveau,
            'club' => $m->club_sigle,
        ], DB::select(
            "SELECT v.* FROM v_trombinoscope_clubs v
               JOIN mandats m ON m.libelle = v.mandat AND m.est_courant = 1
              WHERE v.club_id IN ({$in}) AND v.est_actif = 1",
            $clubIds
        ));

        return [
            'clubs' => array_map(fn ($c) => [
                'id' => (int) $c->id, 'nom' => $c->nom, 'sigle' => $c->sigle,
                'description' => $c->description, 'president' => $c->president ?? '—',
            ], $clubs),
            'demandes' => $demandes,
            'bilans' => $bilans,
            'membres' => $membres,
        ];
    }

    // ------------------------------------------------------------------
    // Étape 2 : ADE
    // ------------------------------------------------------------------

    public function coordinationAde(User $user): array
    {
        if (! $this->baseDisponible()) {
            return ['activites' => []];
        }
        $activites = $this->activites(
            "m.est_courant = 1 AND (a.statut_workflow = 'VALIDEE_PARRAIN'
               OR EXISTS (SELECT 1 FROM validations_activite v WHERE v.activite_id = a.id AND v.etape = 'ETAPE_2_ADE'))",
            [],
            "a.statut_workflow = 'VALIDEE_PARRAIN' DESC, a.date_debut"
        );
        $decisions = $this->decisions(array_map(fn ($a) => $a->id, $activites));

        $peutAccuserReception = $user->hasRole(Role::MEMBRE_ADE);

        return ['activites' => array_map(function ($a) use ($decisions, $peutAccuserReception) {
            $d = $decisions[$a->id] ?? [];
            $d2 = $this->derniere($d, Workflow::ETAPE_2);
            $enAttente = $a->statut_workflow === 'VALIDEE_PARRAIN';

            return [
                'id' => (int) $a->id,
                'code' => $a->code_demande,
                'club' => $a->club_nom,
                'president' => $a->president ?? $a->soumis_par,
                'titre' => $a->titre,
                'categorie' => $a->type_libelle,
                'date' => Format::date($a->date_debut),
                'horaire' => Format::horaire($a->date_debut, $a->date_fin),
                'lieu' => $this->lieu($a),
                'participants' => $a->nb_participants_estime.' participants',
                'budget' => Format::mad($a->budget_estime),
                'description' => $a->description,
                'logistique' => $a->logistique ?: 'Aucun besoin particulier.',
                'parrain' => $this->visa($this->derniere($d, Workflow::ETAPE_1), 'Avis du parrain non disponible'),
                'conflit' => $enAttente ? $this->conflitSalle($a) : null,
                'statut' => match (true) {
                    $enAttente => 'En attente ADE',
                    $d2?->decision === 'A_REVOIR' => 'Report demandé',
                    $d2?->decision === 'REFUSEE' => 'Refusée',
                    default => 'ADE informée',
                },
                'remarque' => $d2?->commentaire ?? '',
                'peutStatuer' => $peutAccuserReception && $enAttente,
            ];
        }, $activites)];
    }

    // ------------------------------------------------------------------
    // Étape 3 et 4 : Vie Estudiantine, Vice-Directeur, Secrétaire Générale
    // ------------------------------------------------------------------

    /** Étape que l'utilisateur valide (null = consultation seule) */
    public function etapeDe(User $user): ?string
    {
        return match (true) {
            $user->hasRole(Role::RESPONSABLE_VIE_ESTUDIANTINE) => Workflow::ETAPE_3,
            $user->hasRole(Role::VICE_DIRECTEUR) => Workflow::ETAPE_4_VD,
            $user->hasRole(Role::SECRETAIRE_GENERALE) => Workflow::ETAPE_4_SG,
            default => null,
        };
    }

    public function validationFinale(User $user): array
    {
        $etape = $this->etapeDe($user);
        $etapesVisibles = $etape === Workflow::ETAPE_3
            ? [Workflow::ETAPE_3]
            : [Workflow::ETAPE_4_VD, Workflow::ETAPE_4_SG];

        if (! $this->baseDisponible()) {
            return [
                'etape' => $etape,
                'etapeLibelle' => $etape ? Workflow::LIBELLES_ETAPES[$etape] : null,
                'dossiers' => [],
                'clubsActifs' => 0,
            ];
        }

        $activites = $this->activites(
            "m.est_courant = 1 AND (a.statut_workflow IN ('AVIS_ADE_ENVOYE', 'DEPOSEE_BOITE_ACTIVITES', 'TRANSMISE_VICE_DIRECTEUR')
               OR EXISTS (SELECT 1 FROM validations_activite v WHERE v.activite_id = a.id
                           AND v.etape IN ('ETAPE_3_RESPONSABLE_VE', 'ETAPE_4_VICE_DIRECTEUR', 'ETAPE_4_SECRETAIRE_GENERALE')))",
            [],
            'a.date_debut'
        );
        $decisions = $this->decisions(array_map(fn ($a) => $a->id, $activites));

        $dossiers = [];
        foreach ($activites as $a) {
            $d = $decisions[$a->id] ?? [];
            $s = $a->statut_workflow;
            $miennes = array_filter($d, fn ($x) => in_array($x->etape, $etapesVisibles, true));
            $peutStatuer = $etape !== null
                && $s === Workflow::STATUT_ATTENDU[$etape]
                && ! $this->derniereValidee($d, $etape);

            // On montre : ce qui attend ma décision + ce que mon étape a déjà traité
            if (! $peutStatuer && ! $miennes && $s !== Workflow::STATUT_ATTENDU[$etape ?? Workflow::ETAPE_3]) {
                continue;
            }

            $vd = $this->derniere($d, Workflow::ETAPE_4_VD);
            $sg = $this->derniere($d, Workflow::ETAPE_4_SG);
            $derniereMienne = $miennes ? end($miennes) : null;

            $dossiers[] = [
                'id' => (int) $a->id,
                'code' => $a->code_demande,
                'club' => $a->club_nom,
                'president' => $a->president ?? $a->soumis_par,
                'titre' => $a->titre,
                'categorie' => $a->type_libelle,
                'date' => Format::date($a->date_debut),
                'horaire' => Format::horaire($a->date_debut, $a->date_fin),
                'salleOfficielle' => $this->lieu($a),
                'participants' => $a->nb_participants_estime.' participants',
                'budget' => Format::mad($a->budget_estime),
                'description' => $a->description,
                'visaParrain' => $this->visa($this->derniere($d, Workflow::ETAPE_1), 'Parrain — en attente'),
                'visaAde' => $this->visa($this->derniere($d, Workflow::ETAPE_2), 'ADE — en attente'),
                'visaAdmin' => $this->visa($this->derniere($d, Workflow::ETAPE_3), 'Vie Estudiantine — dépôt papier en attente')
                    .($a->numero_boite_depot ? ' (boîte '.$a->numero_boite_depot.')' : ''),
                'visaVd' => $this->visa($vd, 'Vice-Directeur — en attente'),
                'visaSg' => $this->visa($sg, 'Secrétaire Générale — en attente'),
                'salleEnAttente' => $a->salles_demandees !== null,
                'statut' => match (true) {
                    $peutStatuer => 'En attente de votre visa',
                    in_array($s, Workflow::VALIDES, true) => 'Autorisée (Officiel)',
                    $s === 'REFUSEE' => 'Refusée',
                    $s === 'ANNULEE' => 'Annulée',
                    default => Workflow::libelle($s),
                },
                'decisionFinale' => $derniereMienne
                    ? $this->visa($derniereMienne, '')
                    : '',
                'peutStatuer' => $peutStatuer,
            ];
        }

        return [
            'etape' => $etape,
            'etapeLibelle' => $etape ? Workflow::LIBELLES_ETAPES[$etape] : null,
            'dossiers' => $dossiers,
            'clubsActifs' => (int) DB::selectOne("SELECT COUNT(*) AS n FROM clubs WHERE statut = 'ACTIF'")->n,
        ];
    }

    private function derniereValidee(array $decisions, string $etape): bool
    {
        foreach ($decisions as $d) {
            if ($d->etape === $etape && $d->decision === 'VALIDEE') {
                return true;
            }
        }

        return false;
    }

    // ------------------------------------------------------------------
    // Salles et réservations (Vice-Directeur / Vie Estudiantine)
    // ------------------------------------------------------------------

    public function gestionSalles(): array
    {
        if (! $this->baseDisponible()) {
            return ['salles' => [], 'demandes' => [], 'typesEspace' => ServiceReservations::TYPES_ESPACE];
        }
        $salles = array_map(fn ($s) => [
            'id' => (int) $s->id,
            'code_salle' => $s->code_salle,
            'nom' => $s->nom,
            'type_espace' => $s->type_espace,
            'batiment' => $s->batiment,
            'capacite' => (int) $s->capacite,
            'equipements' => $s->equipements ?? '',
            'est_disponible' => (bool) $s->est_disponible,
        ], DB::select('SELECT * FROM salles ORDER BY code_salle'));

        $lignes = DB::select(
            "SELECT r.id, r.activite_id, r.salle_id, r.date_debut, r.date_fin, r.statut, r.motif_refus, r.notes,
                    a.titre, a.description, a.nb_participants_estime, a.statut_workflow, a.code_demande,
                    c.nom AS club, s.code_salle, s.nom AS salle_nom, s.capacite
               FROM reservations_salles r
               JOIN activites a ON a.id = r.activite_id
               JOIN clubs c ON c.id = a.club_id
               JOIN salles s ON s.id = r.salle_id
              WHERE a.statut_workflow NOT IN ('BROUILLON', 'ANNULEE', 'REFUSEE')
                AND r.statut <> 'ANNULEE'
              ORDER BY r.statut = 'DEMANDEE' DESC, r.date_debut"
        );
        $decisions = $this->decisions(array_unique(array_map(fn ($l) => $l->activite_id, $lignes)));

        $demandes = array_map(function ($r) use ($decisions) {
            $d = $decisions[$r->activite_id] ?? [];
            $prete = in_array($r->statut_workflow, ServiceReservations::STATUTS_CONFIRMABLES, true);
            $conflits = $r->statut === 'DEMANDEE'
                ? array_filter(
                    $this->reservations->conflits((int) $r->salle_id, $r->date_debut, $r->date_fin, (int) $r->id),
                    fn ($c) => (int) $c->activite_id !== (int) $r->activite_id
                )
                : [];

            return [
                'id' => (int) $r->id,
                'activiteId' => (int) $r->activite_id,
                'code' => $r->code_demande,
                'club' => $r->club,
                'titre' => $r->titre,
                'date' => Format::date($r->date_debut),
                'horaire' => Format::horaire($r->date_debut, $r->date_fin),
                'salleDemandee' => $r->salle_nom,
                'salleId' => (int) $r->salle_id,
                'participants' => $r->nb_participants_estime.' participants',
                'description' => $r->description,
                'logistique' => $r->notes ?: 'Aucun besoin particulier.',
                'avisParrain' => $this->visa($this->derniere($d, Workflow::ETAPE_1), 'Parrain — avis en attente'),
                'avisAde' => $this->visa($this->derniere($d, Workflow::ETAPE_2), 'ADE — avis en attente'),
                'salleAffectee' => $r->code_salle.' — '.$r->salle_nom.' ('.$r->capacite.' places)',
                'conflit' => $conflits ? $this->reservations->messageConflit(reset($conflits)) : null,
                'statut' => match (true) {
                    $r->statut === 'CONFIRMEE' => 'Salle affectée',
                    $r->statut === 'REFUSEE' => 'Refusée (Locaux indisponibles)',
                    $prete => 'En attente salle',
                    default => 'En attente des visas',
                },
                'motifRefus' => $r->motif_refus,
                'peutTraiter' => $r->statut === 'DEMANDEE' && $prete,
            ];
        }, $lignes);

        return ['salles' => $salles, 'demandes' => $demandes, 'typesEspace' => ServiceReservations::TYPES_ESPACE];
    }

    // ------------------------------------------------------------------
    // Pages communes : fiche, calendrier, historique
    // ------------------------------------------------------------------

    public function fiche(int $id, User $user): ?array
    {
        if (! $this->baseDisponible()) {
            return null;
        }
        $a = $this->activites('a.id = ?', [$id])[0] ?? null;
        if (! $a) {
            return null;
        }

        $evenements = [];
        $ajouter = function (string $label, ?string $auteur, ?string $date, string $type = 'info') use (&$evenements) {
            if ($date) {
                $evenements[] = ['label' => $label, 'auteur' => $auteur ?? '—', 'date' => Format::iso($date), 'type' => $type];
            }
        };

        $ajouter('Demande créée ('.$a->code_demande.')', $a->soumis_par, $a->created_at);
        $ajouter('Soumise au Parrain / à la Marraine', $a->soumis_par, $a->date_soumission);

        foreach ($this->decisions([$a->id])[$a->id] ?? [] as $d) {
            $label = Workflow::LIBELLES_ETAPES[$d->etape].' : '.(Workflow::LIBELLES_DECISIONS[$d->decision] ?? $d->decision);
            $ajouter(
                $d->commentaire ? $label.' — '.$d->commentaire : $label,
                $d->validateur,
                $d->date_decision,
                match ($d->decision) { 'REFUSEE' => 'ko', 'A_REVOIR' => 'info', default => 'ok' }
            );
        }

        foreach (DB::select(
            "SELECT r.statut, r.motif_refus, r.updated_at, s.nom, CONCAT(u.prenom, ' ', u.nom) AS par
               FROM reservations_salles r JOIN salles s ON s.id = r.salle_id
               LEFT JOIN utilisateurs u ON u.id = r.validee_par_id
              WHERE r.activite_id = ? AND r.statut IN ('CONFIRMEE', 'REFUSEE')",
            [$a->id]
        ) as $r) {
            $ajouter(
                $r->statut === 'CONFIRMEE' ? "Salle confirmée : {$r->nom}" : "Salle refusée : {$r->nom} — {$r->motif_refus}",
                $r->par, $r->updated_at, $r->statut === 'CONFIRMEE' ? 'ok' : 'ko'
            );
        }

        if (in_array($a->statut_workflow, ['REALISEE', 'ARCHIVEE'], true)) {
            $ajouter('Bilan déposé ('.$a->nb_participants_reel.' participants)', $a->soumis_par, $a->updated_at, 'ok');
        }
        if ($a->statut_workflow === 'ANNULEE') {
            $ajouter('Activité annulée par le club', $a->soumis_par, $a->updated_at, 'ko');
        }

        usort($evenements, fn ($x, $y) => strcmp($y['date'], $x['date']));

        $club = $this->perimetre->clubDuBureau($user->id, (int) $a->club_id);

        return [
            'id' => (int) $a->id,
            'code' => $a->code_demande,
            'titre' => $a->titre,
            'clubId' => (int) $a->club_id,
            'club' => $a->club_nom,
            'type' => $a->type_libelle,
            'statut' => Workflow::cleFiche($a->statut_workflow),
            'badge' => Workflow::badge($a->statut_workflow),
            'statutLibelle' => Workflow::libelle($a->statut_workflow),
            'debut' => Format::iso($a->date_debut),
            'fin' => Format::iso($a->date_fin),
            'salle' => $this->lieu($a),
            'budget' => (float) $a->budget_estime,
            'participants' => (int) $a->nb_participants_estime,
            'description' => $a->description,
            'objectif' => $a->objectif,
            'bilan' => $a->bilan_activite,
            'historique' => $evenements,
            'peutAnnuler' => in_array($a->statut_workflow, Workflow::ANNULABLES, true)
                && ($user->isAdmin() || ($user->hasRole(Role::BUREAU_CLUB) && $club !== null)),
        ];
    }

    public function calendrier(): array
    {
        if (! $this->baseDisponible()) {
            return ['activites' => [], 'clubs' => []];
        }
        $activites = $this->activites(
            "a.statut_workflow IN ('EN_ATTENTE_PARRAIN', 'VALIDEE_PARRAIN', 'AVIS_ADE_ENVOYE', 'DEPOSEE_BOITE_ACTIVITES',
                                   'TRANSMISE_VICE_DIRECTEUR', 'VALIDEE_DEFINITIVE', 'REALISEE', 'ARCHIVEE')"
        );

        return [
            'activites' => array_map(fn ($a) => [
                'id' => (int) $a->id,
                'titre' => $a->titre.' ('.$a->club_sigle.')',
                'clubId' => (int) $a->club_id,
                'statut' => match (true) {
                    $a->statut_workflow === 'VALIDEE_DEFINITIVE' => 'approuvee',
                    in_array($a->statut_workflow, ['REALISEE', 'ARCHIVEE'], true) => 'realisee',
                    default => 'planifiee',
                },
                'debut' => Format::iso($a->date_debut),
                'fin' => Format::iso($a->date_fin),
            ], $activites),
            'clubs' => DB::select("SELECT id, nom FROM clubs WHERE statut = 'ACTIF' ORDER BY nom"),
        ];
    }

    /** Activités réalisées / archivées (pages d'historique) */
    public function historique(): array
    {
        if (! $this->baseDisponible()) {
            return ['archives' => [], 'annees' => []];
        }
        $archives = array_map(fn ($a) => [
            'id' => (int) $a->id,
            'code' => $a->code_demande,
            'annee' => Format::annee($a->mandat),
            'titre' => $a->titre,
            'club' => $a->club_nom,
            'date' => Format::date($a->date_debut),
            'salle' => $this->lieu($a),
            'participantsReels' => (int) $a->nb_participants_reel,
            'resumeBilan' => $a->bilan_activite ?: 'Aucun bilan saisi.',
            'bilanDepose' => (bool) $a->fichier_bilan,
            'fichierBilan' => $a->fichier_bilan ? basename($a->fichier_bilan) : null,
            'lienBilan' => $a->fichier_bilan,
            'depenses' => Format::mad($a->cout_reel).' / '.Format::mad($a->budget_estime),
            'statut' => $a->statut_workflow === 'ARCHIVEE' ? 'Archivée' : 'Réalisée',
        ], $this->activites("a.statut_workflow IN ('REALISEE', 'ARCHIVEE')", [], 'a.date_debut DESC'));

        $annees = array_values(array_unique(array_map(fn ($a) => $a['annee'], $archives)));

        return ['archives' => $archives, 'annees' => $annees];
    }
}
