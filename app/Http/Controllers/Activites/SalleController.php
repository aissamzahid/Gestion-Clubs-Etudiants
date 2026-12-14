<?php

namespace App\Http\Controllers\Activites;

use App\Http\Controllers\Controller;
use App\Services\Activites\LecturesActivites;
use App\Services\Activites\ServiceReservations;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Gestion des salles et affectation des demandes (Vice-Directeur / Vie Estudiantine).
 */
class SalleController extends Controller
{
    use GereErreursMetier;

    public function __construct(
        private readonly ServiceReservations $reservations,
        private readonly LecturesActivites $lectures,
    ) {
    }

    public function index(): Response
    {
        return Inertia::render('Administration/Salles', $this->lectures->gestionSalles());
    }

    public function store(Request $request): RedirectResponse
    {
        $d = $request->validate([
            'code_salle' => ['required', 'string', 'max:40'],
            'nom' => ['required', 'string', 'max:120'],
            'type_espace' => ['required', 'in:'.implode(',', ServiceReservations::TYPES_ESPACE)],
            'batiment' => ['required', 'string', 'max:100'],
            'capacite' => ['required', 'integer', 'min:1'],
            'equipements' => ['nullable', 'string', 'max:1000'],
            'est_disponible' => ['boolean'],
        ]);

        return $this->executer(
            fn () => $this->reservations->ajouterSalle($d + ['equipements' => null, 'est_disponible' => true]),
            'Salle ajoutée.',
            ['SALLE_AJOUTEE', 'salles', null, $d['code_salle']]
        );
    }

    public function confirmer(Request $request, int $id): RedirectResponse
    {
        $d = $request->validate(['salle_id' => ['nullable', 'integer']]);

        return $this->executer(
            fn () => $this->reservations->confirmer($request->user(), $id, $d['salle_id'] ?? null),
            'Salle confirmée pour cette activité.',
            ['RESERVATION_CONFIRMEE', 'reservations_salles', $id]
        );
    }

    public function refuser(Request $request, int $id): RedirectResponse
    {
        $d = $request->validate(['motif' => ['required', 'string', 'max:1000']]);

        return $this->executer(
            fn () => $this->reservations->refuser($request->user(), $id, $d['motif']),
            'Demande de salle refusée.',
            ['RESERVATION_REFUSEE', 'reservations_salles', $id, $d['motif']]
        );
    }
}
