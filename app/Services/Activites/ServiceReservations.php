<?php

namespace App\Services\Activites;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Réservations des salles et détection des conflits (RG18 → RG20).
 *
 * La garantie finale est dans la base (triggers trg_reservations_no_overlap_*) :
 * ce service vérifie AVANT d'écrire pour donner un message clair à l'utilisateur.
 */
class ServiceReservations
{
    public const TYPES_ESPACE = [
        'AMPHITHEATRE', 'SALLE_CONFERENCE', 'SALLE_COURS', 'TERRAIN_SPORT', 'ESPACE_EXPOSITION', 'AUTRE',
    ];

    /** La salle est attribuée à l'étape 4 : seulement après les avis du Parrain et de l'ADE */
    public const STATUTS_CONFIRMABLES = [
        'AVIS_ADE_ENVOYE', 'DEPOSEE_BOITE_ACTIVITES', 'TRANSMISE_VICE_DIRECTEUR', 'VALIDEE_DEFINITIVE',
    ];

    /**
     * Réservations actives (DEMANDEE ou CONFIRMEE) qui chevauchent le créneau [debut, fin)
     * sur la même salle — procédure stockée sp_verifier_conflit_reservation.
     *
     * @return list<object>
     */
    public function conflits(int $salleId, string $debut, string $fin, ?int $ignorerReservationId = null): array
    {
        return DB::select(
            'CALL sp_verifier_conflit_reservation(?, ?, ?, ?)',
            [$salleId, $debut, $fin, $ignorerReservationId]
        );
    }

    /** @return list<object> uniquement les conflits avec des réservations déjà confirmées */
    public function conflitsConfirmes(int $salleId, string $debut, string $fin, ?int $ignorerReservationId = null): array
    {
        return array_values(array_filter(
            $this->conflits($salleId, $debut, $fin, $ignorerReservationId),
            fn ($c) => $c->statut === 'CONFIRMEE'
        ));
    }

    public function messageConflit(object $conflit): string
    {
        return sprintf(
            'Conflit de réservation : la salle est déjà %s pour « %s » (%s, %s) du %s au %s.',
            $conflit->statut === 'CONFIRMEE' ? 'confirmée' : 'demandée',
            $conflit->activite_titre,
            $conflit->club_sigle,
            $conflit->code_demande,
            substr($conflit->date_debut, 0, 16),
            substr($conflit->date_fin, 0, 16)
        );
    }

    /**
     * Demande de salle pour une activité (statut DEMANDEE).
     * Refusée si la salle est indisponible, trop petite ou déjà CONFIRMEE sur le créneau.
     *
     * @return array{id:int, avertissement:?string}
     */
    public function demander(int $activiteId, int $salleId, int $demandeurId, string $debut, string $fin, ?string $notes = null): array
    {
        if ($fin <= $debut) {
            throw new RegleMetierException('La fin du créneau doit être après son début.');
        }

        $salle = DB::selectOne('SELECT id, nom, capacite, est_disponible FROM salles WHERE id = ?', [$salleId])
            ?? throw new RegleMetierException('Salle introuvable.');

        if (! $salle->est_disponible) {
            throw new RegleMetierException("La salle « {$salle->nom} » est marquée indisponible.");
        }

        $participants = (int) DB::selectOne('SELECT nb_participants_estime AS n FROM activites WHERE id = ?', [$activiteId])?->n;
        if ($participants > (int) $salle->capacite) {
            throw new RegleMetierException(
                "Capacité insuffisante : « {$salle->nom} » a {$salle->capacite} places pour {$participants} participants estimés."
            );
        }

        $conflits = $this->conflits($salleId, $debut, $fin);
        foreach ($conflits as $c) {
            if ($c->statut === 'CONFIRMEE') {
                throw new RegleMetierException($this->messageConflit($c));
            }
        }

        DB::insert(
            'INSERT INTO reservations_salles (activite_id, salle_id, demandeur_id, date_debut, date_fin, statut, notes)
             VALUES (?, ?, ?, ?, ?, \'DEMANDEE\', ?)',
            [$activiteId, $salleId, $demandeurId, $debut, $fin, $notes]
        );

        return [
            'id' => (int) DB::getPdo()->lastInsertId(),
            // Une autre demande (non confirmée) existe : on accepte, mais on prévient.
            'avertissement' => $conflits ? $this->messageConflit($conflits[0]).' Le Vice-Directeur arbitrera.' : null,
        ];
    }

    /**
     * Confirmation d'une demande par le Vice-Directeur / la Vie Estudiantine (étape 4),
     * éventuellement sur une autre salle que celle demandée par le club.
     */
    public function confirmer(User $user, int $reservationId, ?int $nouvelleSalleId = null): void
    {
        DB::transaction(function () use ($user, $reservationId, $nouvelleSalleId) {
            $r = DB::selectOne(
                'SELECT r.id, r.salle_id, r.date_debut, r.date_fin, r.statut, r.activite_id,
                        a.statut_workflow, a.nb_participants_estime
                   FROM reservations_salles r
                   JOIN activites a ON a.id = r.activite_id
                  WHERE r.id = ?
                  FOR UPDATE',
                [$reservationId]
            ) ?? throw new RegleMetierException('Réservation introuvable.');

            if ($r->statut !== 'DEMANDEE') {
                throw new RegleMetierException('Cette demande de salle a déjà été traitée.');
            }
            if (! in_array($r->statut_workflow, self::STATUTS_CONFIRMABLES, true)) {
                throw new RegleMetierException(
                    'La salle ne peut être attribuée qu’après les avis du Parrain et de l’ADE (statut actuel : '
                    .Workflow::libelle($r->statut_workflow).').'
                );
            }

            $salleId = $nouvelleSalleId ?: (int) $r->salle_id;
            $salle = DB::selectOne('SELECT id, nom, capacite, est_disponible FROM salles WHERE id = ? FOR UPDATE', [$salleId])
                ?? throw new RegleMetierException('Salle introuvable.');

            if (! $salle->est_disponible) {
                throw new RegleMetierException("La salle « {$salle->nom} » est marquée indisponible.");
            }
            if ((int) $r->nb_participants_estime > (int) $salle->capacite) {
                throw new RegleMetierException(
                    "Capacité insuffisante : « {$salle->nom} » a {$salle->capacite} places pour {$r->nb_participants_estime} participants."
                );
            }

            $conflits = $this->conflitsConfirmes($salleId, $r->date_debut, $r->date_fin, $reservationId);
            if ($conflits) {
                throw new RegleMetierException($this->messageConflit($conflits[0]));
            }

            // Le trigger trg_reservations_no_overlap_update re-vérifie le chevauchement.
            DB::update(
                'UPDATE reservations_salles
                    SET salle_id = ?, statut = \'CONFIRMEE\', validee_par_id = ?, motif_refus = NULL
                  WHERE id = ?',
                [$salleId, $user->id, $reservationId]
            );
        });
    }

    public function refuser(User $user, int $reservationId, string $motif): void
    {
        if (trim($motif) === '') {
            throw new RegleMetierException('Le motif du refus est obligatoire.');
        }

        $n = DB::update(
            'UPDATE reservations_salles
                SET statut = \'REFUSEE\', motif_refus = ?, validee_par_id = ?
              WHERE id = ? AND statut = \'DEMANDEE\'',
            [trim($motif), $user->id, $reservationId]
        );

        if ($n === 0) {
            throw new RegleMetierException('Cette demande de salle est introuvable ou déjà traitée.');
        }
    }

    /** Annule toutes les réservations actives d'une activité (activité refusée ou annulée) */
    public function libererSallesDe(int $activiteId): int
    {
        return DB::update(
            'UPDATE reservations_salles SET statut = \'ANNULEE\'
              WHERE activite_id = ? AND statut IN (\'DEMANDEE\', \'CONFIRMEE\')',
            [$activiteId]
        );
    }

    /** @param array{code_salle:string, nom:string, type_espace:string, batiment:string, capacite:int, equipements:?string, est_disponible:bool} $d */
    public function ajouterSalle(array $d): int
    {
        $code = strtoupper(trim($d['code_salle']));

        if (DB::selectOne('SELECT id FROM salles WHERE code_salle = ?', [$code])) {
            throw new RegleMetierException("Le code salle « {$code} » existe déjà.");
        }
        if (! in_array($d['type_espace'], self::TYPES_ESPACE, true)) {
            throw new RegleMetierException('Type d’espace invalide.');
        }

        DB::insert(
            'INSERT INTO salles (code_salle, nom, type_espace, batiment, capacite, equipements, est_disponible)
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$code, trim($d['nom']), $d['type_espace'], trim($d['batiment']), (int) $d['capacite'],
                $d['equipements'] ?: null, $d['est_disponible'] ? 1 : 0]
        );

        return (int) DB::getPdo()->lastInsertId();
    }
}
