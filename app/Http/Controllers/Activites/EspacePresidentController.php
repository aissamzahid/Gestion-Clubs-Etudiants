<?php

namespace App\Http\Controllers\Activites;

use App\Http\Controllers\Controller;
use App\Services\Activites\LecturesActivites;
use App\Services\Activites\Perimetre;
use App\Services\Activites\RegleMetierException;
use App\Services\Activites\ServiceActivites;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Espace du bureau de club : proposer une activité, suivre ses demandes, déposer les bilans.
 */
class EspacePresidentController extends Controller
{
    use GereErreursMetier;

    public function __construct(
        private readonly ServiceActivites $activites,
        private readonly LecturesActivites $lectures,
        private readonly Perimetre $perimetre,
    ) {
    }

    public function dashboard(Request $request): Response
    {
        return Inertia::render('President/Dashboard', $this->lectures->tableauDeBordPresident($request->user()));
    }

    public function create(Request $request): Response
    {
        return Inertia::render('President/NouvelleActivite', $this->lectures->formulaireNouvelleActivite($request->user()));
    }

    public function selectionnerClub(Request $request): RedirectResponse
    {
        $donnees = $request->validate(['club_id' => ['required', 'integer']]);
        $clubId = (int) $donnees['club_id'];
        abort_unless($this->perimetre->clubDuBureau($request->user()->id, $clubId), 403);
        $request->session()->put('club_bureau_actif', $clubId);

        return redirect()->route('president.dashboard');
    }

    public function store(Request $request): RedirectResponse
    {
        $d = $request->validate([
            'club_id' => ['nullable', 'integer'],
            'titre' => ['required', 'string', 'max:180'],
            'type_activite_id' => ['required', 'integer'],
            'date' => ['required', 'date_format:Y-m-d', 'after:today'],
            'heure_debut' => ['required', 'date_format:H:i'],
            'heure_fin' => ['required', 'date_format:H:i', 'after:heure_debut'],
            'salle_id' => ['nullable', 'integer'],
            'budget' => ['required', 'numeric', 'min:0', 'max:99999999'],
            'participants' => ['required', 'integer', 'min:1'],
            'description' => ['required', 'string', 'max:5000'],
            'objectif' => ['nullable', 'string', 'max:2000'],
            'logistique' => ['nullable', 'string', 'max:1000'],
        ], [], [
            'date' => 'date souhaitée', 'heure_debut' => 'heure de début', 'heure_fin' => 'heure de fin',
            'type_activite_id' => 'type d’événement', 'participants' => 'nombre de participants',
        ]);

        try {
            $r = $this->activites->proposer($request->user(), [
                'club_id' => isset($d['club_id']) ? (int) $d['club_id'] : null,
                'type_activite_id' => (int) $d['type_activite_id'],
                'titre' => $d['titre'],
                'description' => $d['description'],
                'objectif' => $d['objectif'] ?? null,
                'date_debut' => $d['date'].' '.$d['heure_debut'].':00',
                'date_fin' => $d['date'].' '.$d['heure_fin'].':00',
                'nb_participants_estime' => (int) $d['participants'],
                'budget_estime' => (float) $d['budget'],
                'salle_id' => $d['salle_id'] ?? null,
                'logistique' => $d['logistique'] ?? null,
            ]);
        } catch (RegleMetierException $e) {
            return back()->withInput()->with('error', $e->getMessage());
        }

        AuditLogger::log('ACTIVITE_PROPOSEE', 'activites', $r['id'], "Demande {$r['code']} soumise au parrain");
        if (isset($d['club_id'])) {
            $request->session()->put('club_bureau_actif', (int) $d['club_id']);
        }

        $redirection = redirect()
            ->route('president.dashboard')
            ->with('success', "Demande {$r['code']} soumise au Parrain / à la Marraine.");

        // Une autre demande vise la même salle sur ce créneau : on prévient le club.
        return $r['avertissement'] ? $redirection->with('error', $r['avertissement']) : $redirection;
    }

    public function bilans(Request $request): Response
    {
        return Inertia::render('President/Bilan', $this->lectures->bilansPresident($request->user()));
    }

    public function deposerBilan(Request $request): RedirectResponse
    {
        $d = $request->validate([
            'activite_id' => ['required', 'integer'],
            'participants_reels' => ['required', 'integer', 'min:0'],
            'depenses_reelles' => ['required', 'numeric', 'min:0'],
            'compte_rendu' => ['required', 'string', 'max:5000'],
            'fichier' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
        ]);

        $id = (int) $d['activite_id'];

        return $this->executer(function () use ($request, $d, $id) {
            $this->activites->deposerBilan(
                $request->user(), $id, (int) $d['participants_reels'], (float) $d['depenses_reelles'], $d['compte_rendu']
            );

            if ($request->hasFile('fichier')) {
                $chemin = $request->file('fichier')->store('bilans', 'public');
                $this->activites->ajouterDocument(
                    $request->user(), $id, 'BILAN_FINAL', $request->file('fichier')->getClientOriginalName(),
                    '/storage/'.$chemin, 'PDF'
                );
            }
        }, 'Bilan transmis au Parrain / à la Marraine pour visa.', ['BILAN_DEPOSE', 'activites', $id]);
    }

    public function annuler(Request $request, int $id): RedirectResponse
    {
        $d = $request->validate(['motif' => ['required', 'string', 'max:1000']]);

        return $this->executer(
            fn () => $this->activites->annuler($request->user(), $id, $d['motif']),
            'Activité annulée. Les salles réservées ont été libérées.',
            ['ACTIVITE_ANNULEE', 'activites', $id, $d['motif']]
        );
    }
}
