<?php

namespace App\Http\Controllers\Activites;

use App\Http\Controllers\Controller;
use App\Services\Activites\LecturesActivites;
use App\Services\Activites\ServiceActivites;
use App\Services\Activites\Workflow;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Les 4 étapes de validation d'une demande d'activité.
 *   Étape 1 : Parrain / Marraine          (page Parrain/MonClub)
 *   Étape 2 : ADE                         (page Ade/Coordination)
 *   Étape 3 : Responsable Vie Estudiantine (page VieEstudiantine/ValidationFinale)
 *   Étape 4 : Vice-Directeur + Secrétaire Générale (même page)
 */
class ValidationActiviteController extends Controller
{
    use GereErreursMetier;

    private const LIBELLES = [
        'VALIDEE' => 'validée',
        'AVISE' => 'avis favorable enregistré',
        'REFUSEE' => 'refusée',
        'A_REVOIR' => 'renvoyée pour modification',
    ];

    public function __construct(
        private readonly ServiceActivites $activites,
        private readonly LecturesActivites $lectures,
    ) {
    }

    // ---- Étape 1 ------------------------------------------------------

    public function espaceParrain(Request $request): Response
    {
        return Inertia::render('Parrain/MonClub', $this->lectures->espaceParrain($request->user()));
    }

    public function decisionParrain(Request $request, int $id): RedirectResponse
    {
        return $this->decider($request, $id, Workflow::ETAPE_1);
    }

    public function viserBilan(Request $request, int $id): RedirectResponse
    {
        return $this->executer(
            fn () => $this->activites->viserBilan($request->user(), $id),
            'Bilan visé : l’activité est archivée.',
            ['BILAN_VISE', 'activites', $id]
        );
    }

    // ---- Étape 2 ------------------------------------------------------

    public function coordinationAde(Request $request): Response
    {
        return Inertia::render('Ade/Coordination', $this->lectures->coordinationAde($request->user()));
    }

    public function avisAde(Request $request, int $id): RedirectResponse
    {
        return $this->decider($request, $id, Workflow::ETAPE_2);
    }

    // ---- Étapes 3 et 4 ------------------------------------------------

    public function validationFinale(Request $request): Response
    {
        return Inertia::render('VieEstudiantine/ValidationFinale', $this->lectures->validationFinale($request->user()));
    }

    public function decisionFinale(Request $request, int $id): RedirectResponse
    {
        $user = $request->user();
        $etape = $this->lectures->etapeDe($user);

        abort_unless(in_array($etape, [Workflow::ETAPE_3, Workflow::ETAPE_4_VD, Workflow::ETAPE_4_SG], true), 403);

        return $this->decider($request, $id, $etape);
    }

    // ------------------------------------------------------------------

    private function decider(Request $request, int $id, string $etape): RedirectResponse
    {
        $d = $request->validate([
            'decision' => ['required', 'string', 'in:'.implode(',', Workflow::DECISIONS[$etape])],
            'commentaire' => ['nullable', 'string', 'max:2000'],
            'numero_boite' => ['nullable', 'string', 'max:50'],
        ]);

        $visaFinal = $d['decision'] === 'VALIDEE' && in_array($etape, [Workflow::ETAPE_4_VD, Workflow::ETAPE_4_SG], true);

        return $this->executer(
            fn () => $this->activites->decider(
                $request->user(), $id, $etape, $d['decision'], $d['commentaire'] ?? null, $d['numero_boite'] ?? null
            ),
            fn (string $nouveauStatut) => $visaFinal && $nouveauStatut !== 'VALIDEE_DEFINITIVE'
                ? 'Votre visa a été enregistré. Le dossier attend le second visa.'
                : 'Demande '.self::LIBELLES[$d['decision']].' — '.Workflow::libelle($nouveauStatut).'.',
            ['DECISION_'.$etape, 'activites', $id, trim($d['decision'].' '.($d['commentaire'] ?? ''))]
        );
    }
}
