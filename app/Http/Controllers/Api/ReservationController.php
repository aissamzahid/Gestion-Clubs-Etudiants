<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AppelleProcedures;
use App\Http\Controllers\Concerns\ControleAcces;
use App\Http\Controllers\Controller;
use App\Models\Activite;
use App\Models\Reservation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Réservations de salles.
 * La détection des conflits est faite par la base (trigger trg_reservations_bi) :
 * en cas de chevauchement, l'API répond 409 Conflict.
 */
class ReservationController extends Controller
{
    use AppelleProcedures, ControleAcces;

    /** GET /reservations?statut=&salle_id=&activite_id=&du=&au= */
    public function index(Request $request): JsonResponse
    {
        $filtres = $request->validate([
            'statut'      => ['nullable', Rule::in(Reservation::STATUTS)],
            'salle_id'    => ['nullable', 'integer'],
            'activite_id' => ['nullable', 'integer'],
            'du'          => ['nullable', 'date'],
            'au'          => ['nullable', 'date'],
        ]);

        $reservations = DB::table('v_reservations_detail')
            ->when($filtres['statut'] ?? null, fn ($q, $v) => $q->where('statut', $v))
            ->when($filtres['salle_id'] ?? null, fn ($q, $v) => $q->where('salle_id', $v))
            ->when($filtres['activite_id'] ?? null, fn ($q, $v) => $q->where('activite_id', $v))
            ->when($filtres['du'] ?? null, fn ($q, $v) => $q->where('date_fin', '>=', $v))
            ->when($filtres['au'] ?? null, fn ($q, $v) => $q->where('date_debut', '<=', $v))
            ->orderBy('date_debut')
            ->get();

        return response()->json($reservations);
    }

    /** POST /activites/{activite}/reservations  { salle_id, date_debut, date_fin } */
    public function store(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerProprietaire($request, $activite);

        $donnees = $request->validate([
            'salle_id'   => ['required', 'integer'],
            'date_debut' => ['required', 'date', 'after:now'],
            'date_fin'   => ['required', 'date', 'after:date_debut'],
        ]);

        $resultat = $this->selectionner('reserver_salle', [
            $activite->id,
            $donnees['salle_id'],
            $request->user()->id,
            Carbon::parse($donnees['date_debut'])->format('Y-m-d H:i:s'),
            Carbon::parse($donnees['date_fin'])->format('Y-m-d H:i:s'),
        ]);

        $reservation = Reservation::with('salle:id,nom,capacite')->findOrFail($resultat[0]->reservation_id);

        return response()->json($reservation, 201);
    }

    /** POST /reservations/{reservation}/confirmer — administration */
    public function confirmer(Request $request, Reservation $reservation): JsonResponse
    {
        $this->exigerRole($request, 'ADMINISTRATION');

        $this->executer('traiter_reservation', [$reservation->id, $request->user()->id, 'Confirmee', null]);

        return response()->json($reservation->fresh());
    }

    /** POST /reservations/{reservation}/refuser  { motif } — administration */
    public function refuser(Request $request, Reservation $reservation): JsonResponse
    {
        $this->exigerRole($request, 'ADMINISTRATION');

        $donnees = $request->validate(['motif' => ['required', 'string', 'max:2000']]);

        $this->executer('traiter_reservation', [$reservation->id, $request->user()->id, 'Refusee', $donnees['motif']]);

        return response()->json($reservation->fresh());
    }

    /** POST /reservations/{reservation}/annuler — club propriétaire ou administration */
    public function annuler(Request $request, Reservation $reservation): JsonResponse
    {
        if ($this->roleDe($request) !== 'ADMINISTRATION') {
            $this->exigerProprietaire($request, $reservation->activite);
        }

        $this->executer('annuler_reservation', [$reservation->id, $request->user()->id]);

        return response()->json($reservation->fresh());
    }
}
