<?php

namespace App\Services\Activites;

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Cycle de vie des activités : proposition, décisions des 4 étapes, annulation, bilan, archivage.
 *
 * La progression du workflow passe par la procédure de Mustapha
 * sp_enregistrer_decision_validation ; le trigger trg_activites_workflow_guard
 * bloque tout saut d'étape côté base. Ce service ajoute les contrôles d'accès
 * (qui peut statuer sur quoi) et les vérifications qui précèdent chaque décision.
 */
class ServiceActivites
{
    public function __construct(
        private readonly Perimetre $perimetre,
        private readonly ServiceReservations $reservations,
    ) {
    }

    // ------------------------------------------------------------------
    // 1. Proposition par le bureau du club
    // ------------------------------------------------------------------

    /**
     * Crée la demande (BROUILLON), la soumet au Parrain (EN_ATTENTE_PARRAIN)
     * et enregistre la demande de salle éventuelle.
     *
     * @param array{type_activite_id:int, titre:string, description:string, objectif:?string,
     *              date_debut:string, date_fin:string, nb_participants_estime:int, budget_estime:float,
     *              salle_id:?int, logistique:?string} $d
     * @return array{id:int, code:string, avertissement:?string}
     */
    public function proposer(User $user, array $d): array
    {
        $club = $this->perimetre->exigerClubDuBureau($user->id);
        $mandatId = $this->perimetre->mandatCourantId();

        if ($d['date_fin'] <= $d['date_debut']) {
            throw new RegleMetierException('L’heure de fin doit être après l’heure de début.');
        }
        if ($d['date_debut'] <= date('Y-m-d H:i:s')) {
            throw new RegleMetierException('La date de l’activité doit être dans le futur.');
        }
        if (! DB::selectOne('SELECT id FROM types_activite WHERE id = ?', [$d['type_activite_id']])) {
            throw new RegleMetierException('Type d’activité inconnu.');
        }

        return DB::transaction(function () use ($user, $d, $club, $mandatId) {
            $code = $this->genererCode();

            DB::insert(
                'INSERT INTO activites (code_demande, club_id, mandat_id, type_activite_id, soumise_par_id,
                                        titre, description, objectif, date_debut, date_fin,
                                        nb_participants_estime, budget_estime, statut_workflow)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'BROUILLON\')',
                [$code, $club->id, $mandatId, $d['type_activite_id'], $user->id,
                    trim($d['titre']), trim($d['description']), $d['objectif'] ?? null,
                    $d['date_debut'], $d['date_fin'], (int) $d['nb_participants_estime'], (float) $d['budget_estime']]
            );
            $id = (int) DB::getPdo()->lastInsertId();

            $avertissement = null;
            if (! empty($d['salle_id'])) {
                $resa = $this->reservations->demander(
                    $id, (int) $d['salle_id'], $user->id, $d['date_debut'], $d['date_fin'], $d['logistique'] ?? null
                );
                $avertissement = $resa['avertissement'];
            }

            // Soumission à l'étape 1 (Parrain / Marraine)
            DB::update(
                'UPDATE activites SET statut_workflow = \'EN_ATTENTE_PARRAIN\', date_soumission = NOW() WHERE id = ?',
                [$id]
            );

            return ['id' => $id, 'code' => $code, 'avertissement' => $avertissement];
        });
    }

    /** Code unique ACT-AAAA-NNNN (RG11), calculé sous verrou pour éviter les doublons */
    private function genererCode(): string
    {
        $annee = date('Y');
        $dernier = DB::selectOne(
            'SELECT code_demande FROM activites WHERE code_demande LIKE ? ORDER BY code_demande DESC LIMIT 1 FOR UPDATE',
            ["ACT-{$annee}-%"]
        )?->code_demande;

        $numero = $dernier ? ((int) substr($dernier, -4)) + 1 : 1;

        return sprintf('ACT-%s-%04d', $annee, $numero);
    }

    // ------------------------------------------------------------------
    // 2. Décisions des 4 étapes
    // ------------------------------------------------------------------

    /**
     * Enregistre la décision d'une étape et fait avancer le workflow.
     *
     * @return string Nouveau statut_workflow
     */
    public function decider(User $user, int $activiteId, string $etape, string $decision, ?string $commentaire = null, ?string $numeroBoite = null): string
    {
        $commentaire = $commentaire !== null ? trim($commentaire) : null;
        $commentaire = $commentaire === '' ? null : $commentaire;

        if (! isset(Workflow::DECISIONS[$etape])) {
            throw new RegleMetierException('Étape de validation inconnue.');
        }
        if (! in_array($decision, Workflow::DECISIONS[$etape], true)) {
            throw new RegleMetierException('Décision non autorisée à cette étape.');
        }
        if (in_array($decision, ['REFUSEE', 'A_REVOIR'], true) && $commentaire === null) {
            throw new RegleMetierException('Un commentaire est obligatoire pour refuser ou demander une modification.');
        }

        return DB::transaction(function () use ($user, $activiteId, $etape, $decision, $commentaire, $numeroBoite) {
            $a = DB::selectOne(
                'SELECT id, club_id, statut_workflow, titre FROM activites WHERE id = ? FOR UPDATE',
                [$activiteId]
            ) ?? throw new RegleMetierException('Activité introuvable.');

            $this->autoriserEtape($user, $etape, (int) $a->club_id);

            $attendu = Workflow::STATUT_ATTENDU[$etape];
            if ($a->statut_workflow !== $attendu) {
                throw new RegleMetierException(sprintf(
                    'Cette demande n’est pas à l’étape « %s » (statut actuel : %s).',
                    Workflow::LIBELLES_ETAPES[$etape],
                    Workflow::libelle($a->statut_workflow)
                ));
            }

            if ($etape === Workflow::ETAPE_3 && $decision === 'VALIDEE' && trim((string) $numeroBoite) === '') {
                throw new RegleMetierException('Le numéro de la boîte de dépôt est obligatoire (RG14).');
            }

            if (in_array($etape, [Workflow::ETAPE_4_VD, Workflow::ETAPE_4_SG], true)) {
                $this->verifierEtape4($activiteId, $etape, $decision);
            }

            DB::statement(
                'CALL sp_enregistrer_decision_validation(?, ?, ?, ?, ?, ?)',
                [$activiteId, $etape, $user->id, $decision, $commentaire,
                    $numeroBoite !== null && trim($numeroBoite) !== '' ? trim($numeroBoite) : null]
            );

            if ($decision === 'REFUSEE') {
                $this->reservations->libererSallesDe($activiteId);
            }

            return DB::selectOne('SELECT statut_workflow FROM activites WHERE id = ?', [$activiteId])->statut_workflow;
        });
    }

    /** Qui peut statuer à quelle étape (l'ADMIN peut tout faire) */
    private function autoriserEtape(User $user, string $etape, int $clubId): void
    {
        if ($user->isAdmin()) {
            return;
        }

        $ok = match ($etape) {
            Workflow::ETAPE_1 => $user->hasRole(Role::MARRAINE_PARRAIN)
                && in_array($clubId, $this->perimetre->clubsDuParrain($user->id), true),
            Workflow::ETAPE_2 => $user->hasRole(Role::MEMBRE_ADE),
            Workflow::ETAPE_3 => $user->hasRole(Role::RESPONSABLE_VIE_ESTUDIANTINE),
            Workflow::ETAPE_4_VD => $user->hasRole(Role::VICE_DIRECTEUR),
            Workflow::ETAPE_4_SG => $user->hasRole(Role::SECRETAIRE_GENERALE),
            default => false,
        };

        if (! $ok) {
            throw new RegleMetierException('Vous n’êtes pas habilité(e) à statuer à cette étape pour cette activité.');
        }
    }

    /** Étape 4 : une seule décision par validateur, et salle confirmée avant le visa du Vice-Directeur */
    private function verifierEtape4(int $activiteId, string $etape, string $decision): void
    {
        $deja = DB::selectOne(
            'SELECT id FROM validations_activite WHERE activite_id = ? AND etape = ? AND decision = \'VALIDEE\'',
            [$activiteId, $etape]
        );
        if ($deja) {
            throw new RegleMetierException('Vous avez déjà validé cette activité ; la co-validation est en attente.');
        }

        if ($etape === Workflow::ETAPE_4_VD && $decision === 'VALIDEE') {
            $enAttente = (int) DB::selectOne(
                'SELECT COUNT(*) AS n FROM reservations_salles WHERE activite_id = ? AND statut = \'DEMANDEE\'',
                [$activiteId]
            )->n;
            if ($enAttente > 0) {
                throw new RegleMetierException('Confirmez ou refusez d’abord la demande de salle de cette activité (Gestion des salles).');
            }
        }
    }

    // ------------------------------------------------------------------
    // 3. Annulation, bilan, archivage
    // ------------------------------------------------------------------

    public function annuler(User $user, int $activiteId, string $motif): void
    {
        if (trim($motif) === '') {
            throw new RegleMetierException('Le motif d’annulation est obligatoire.');
        }

        DB::transaction(function () use ($user, $activiteId) {
            $a = $this->activiteDuClub($user, $activiteId);

            if (! in_array($a->statut_workflow, Workflow::ANNULABLES, true)) {
                throw new RegleMetierException('Cette activité ne peut plus être annulée ('.Workflow::libelle($a->statut_workflow).').');
            }

            DB::update('UPDATE activites SET statut_workflow = \'ANNULEE\' WHERE id = ?', [$activiteId]);
            $this->reservations->libererSallesDe($activiteId);
        });
    }

    /** Le club saisit le bilan d'une activité validée et terminée → REALISEE (RG21) */
    public function deposerBilan(User $user, int $activiteId, int $participantsReels, float $coutReel, string $bilan): void
    {
        if (trim($bilan) === '') {
            throw new RegleMetierException('Le compte rendu du bilan est obligatoire.');
        }
        if ($coutReel < 0) {
            throw new RegleMetierException('Le coût réel ne peut pas être négatif.');
        }

        DB::transaction(function () use ($user, $activiteId, $participantsReels, $coutReel, $bilan) {
            $a = $this->activiteDuClub($user, $activiteId);

            if ($a->statut_workflow !== 'VALIDEE_DEFINITIVE') {
                throw new RegleMetierException('Seule une activité validée définitivement peut recevoir un bilan.');
            }
            if ($a->date_fin > date('Y-m-d H:i:s')) {
                throw new RegleMetierException('Le bilan ne peut être déposé qu’après la fin de l’activité.');
            }

            DB::update(
                'UPDATE activites
                    SET statut_workflow = \'REALISEE\', nb_participants_reel = ?, cout_reel = ?, bilan_activite = ?
                  WHERE id = ?',
                [$participantsReels, $coutReel, trim($bilan), $activiteId]
            );
        });
    }

    /** Le Parrain / la Marraine vise le bilan → ARCHIVEE */
    public function viserBilan(User $user, int $activiteId): void
    {
        DB::transaction(function () use ($user, $activiteId) {
            $a = DB::selectOne('SELECT id, club_id, statut_workflow FROM activites WHERE id = ? FOR UPDATE', [$activiteId])
                ?? throw new RegleMetierException('Activité introuvable.');

            $this->autoriserEtape($user, Workflow::ETAPE_1, (int) $a->club_id);

            if ($a->statut_workflow !== 'REALISEE') {
                throw new RegleMetierException('Seul le bilan d’une activité réalisée peut être visé.');
            }

            DB::update('UPDATE activites SET statut_workflow = \'ARCHIVEE\' WHERE id = ?', [$activiteId]);
        });
    }

    /** Pièce jointe (affiche, bilan PDF...) — table documents_activite (RG17) */
    public function ajouterDocument(User $user, int $activiteId, string $type, string $titre, string $chemin, string $format): void
    {
        DB::insert(
            'INSERT INTO documents_activite (activite_id, televerse_par_id, type_document, titre, chemin_fichier, format_fichier)
             VALUES (?, ?, ?, ?, ?, ?)',
            [$activiteId, $user->id, $type, $titre, $chemin, strtoupper($format)]
        );
    }

    /** Activité verrouillée, appartenant au club du bureau de l'utilisateur */
    private function activiteDuClub(User $user, int $activiteId): object
    {
        $a = DB::selectOne(
            'SELECT id, club_id, statut_workflow, date_fin FROM activites WHERE id = ? FOR UPDATE',
            [$activiteId]
        ) ?? throw new RegleMetierException('Activité introuvable.');

        if (! $user->isAdmin()) {
            $club = $this->perimetre->clubDuBureau($user->id);
            if (! $club || (int) $club->id !== (int) $a->club_id) {
                throw new RegleMetierException('Cette activité appartient à un autre club.');
            }
        }

        return $a;
    }
}
