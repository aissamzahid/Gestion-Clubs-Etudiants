<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AppelleProcedures;
use App\Http\Controllers\Concerns\ControleAcces;
use App\Http\Controllers\Controller;
use App\Models\Activite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Gestion des activités : CRUD + workflow de validation.
 * Le workflow (soumettre, décider, annuler, réaliser, archiver) est délégué
 * aux procédures stockées : la base garantit les règles de gestion.
 */
class ActiviteController extends Controller
{
    use AppelleProcedures, ControleAcces;

    /** GET /activites?statut=&club_id=&type_activite=&du=&au=&q= */
    public function index(Request $request): JsonResponse
    {
        $filtres = $request->validate([
            'statut'        => ['nullable', Rule::in(Activite::STATUTS)],
            'club_id'       => ['nullable', 'integer'],
            'type_activite' => ['nullable', Rule::in(Activite::TYPES)],
            'du'            => ['nullable', 'date'],
            'au'            => ['nullable', 'date'],
            'q'             => ['nullable', 'string', 'max:100'],
            'par_page'      => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $activites = Activite::query()
            ->with('club:id,nom')
            ->when($filtres['statut'] ?? null, fn ($q, $v) => $q->where('statut', $v))
            ->when($filtres['club_id'] ?? null, fn ($q, $v) => $q->where('club_id', $v))
            ->when($filtres['type_activite'] ?? null, fn ($q, $v) => $q->where('type_activite', $v))
            ->when($filtres['q'] ?? null, fn ($q, $v) => $q->where('titre', 'like', "%{$v}%"))
            ->entre($filtres['du'] ?? null, $filtres['au'] ?? null)
            ->orderBy('date_debut')
            ->paginate($filtres['par_page'] ?? 20);

        return response()->json($activites);
    }

    /** GET /activites/{activite} */
    public function show(Activite $activite): JsonResponse
    {
        $activite->load([
            'club:id,nom',
            'createur:id,name',
            'reservations.salle:id,nom,capacite',
            'decisions.decideur:id,name',
        ]);

        return response()->json($activite);
    }

    /** POST /activites — le président crée une activité pour SON club (état Brouillon) */
    public function store(Request $request): JsonResponse
    {
        $this->exigerRole($request, 'PRESIDENT');

        $donnees = $request->validate($this->regles());

        // Un président crée toujours pour son propre club ; l'ADMIN doit préciser club_id
        if ($this->roleDe($request) === 'PRESIDENT') {
            $donnees['club_id'] = $this->clubDe($request) ?? abort(403, 'Aucun club associe a votre compte');
        } else {
            $donnees += $request->validate(['club_id' => ['required', 'integer', 'exists:clubs,id']]);
        }

        $donnees['createur_id'] = $request->user()->id;

        $activite = $this->avecGestionErreurs(fn () => Activite::create($donnees));

        return response()->json($activite->fresh(), 201);
    }

    /** PUT /activites/{activite} — possible seulement en Brouillon ou A corriger (vérifié par trigger) */
    public function update(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerProprietaire($request, $activite);

        // Les dates absentes de la requête gardent leur valeur actuelle (pour comparer début/fin)
        $request->mergeIfMissing([
            'date_debut' => $activite->date_debut->format('Y-m-d H:i:s'),
            'date_fin'   => $activite->date_fin->format('Y-m-d H:i:s'),
        ]);

        $donnees = $request->validate($this->regles(partiel: true));

        $this->avecGestionErreurs(fn () => $activite->update($donnees));

        return response()->json($activite->fresh());
    }

    /** DELETE /activites/{activite} — uniquement un brouillon (sinon : annuler) */
    public function destroy(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerProprietaire($request, $activite);

        if ($activite->statut !== 'Brouillon') {
            return response()->json([
                'message' => 'Seul un brouillon peut etre supprime. Utilisez l\'annulation pour garder l\'historique.',
            ], 422);
        }

        $activite->delete();

        return response()->json(null, 204);
    }

    // ------------------------------------------------------------------
    // Workflow
    // ------------------------------------------------------------------

    /** POST /activites/{activite}/soumettre */
    public function soumettre(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerProprietaire($request, $activite);

        $this->executer('soumettre_activite', [$activite->id, $request->user()->id]);

        return response()->json($activite->fresh());
    }

    /** POST /activites/{activite}/decision  { decision: Validee|Refusee|A corriger, commentaire } */
    public function decider(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerRole($request, 'RVE');

        $donnees = $request->validate([
            'decision'    => ['required', Rule::in(['Validee', 'Refusee', 'A corriger'])],
            'commentaire' => ['nullable', 'string', 'max:2000', 'required_unless:decision,Validee'],
        ]);

        $this->executer('decider_activite', [
            $activite->id, $request->user()->id, $donnees['decision'], $donnees['commentaire'] ?? null,
        ]);

        return response()->json($activite->fresh()->load('decisions.decideur:id,name'));
    }

    /** POST /activites/{activite}/annuler  { motif } — le club propriétaire ou la RVE */
    public function annuler(Request $request, Activite $activite): JsonResponse
    {
        if ($this->roleDe($request) !== 'RVE') {
            $this->exigerProprietaire($request, $activite);
        }

        $donnees = $request->validate(['motif' => ['required', 'string', 'max:2000']]);

        $this->executer('annuler_activite', [$activite->id, $request->user()->id, $donnees['motif']]);

        return response()->json($activite->fresh());
    }

    /** POST /activites/{activite}/realiser  { nb_participants_reel, depenses_reelles, bilan } */
    public function realiser(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerProprietaire($request, $activite);

        $donnees = $request->validate([
            'nb_participants_reel' => ['required', 'integer', 'min:0'],
            'depenses_reelles'     => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'bilan'                => ['required', 'string', 'max:5000'],
        ]);

        $this->executer('realiser_activite', [
            $activite->id, $request->user()->id,
            $donnees['nb_participants_reel'], $donnees['depenses_reelles'], $donnees['bilan'],
        ]);

        return response()->json($activite->fresh());
    }

    /** POST /activites/{activite}/archiver */
    public function archiver(Request $request, Activite $activite): JsonResponse
    {
        $this->exigerRole($request, 'RVE');

        $this->executer('archiver_activite', [$activite->id, $request->user()->id]);

        return response()->json($activite->fresh());
    }

    /** GET /activites/{activite}/historique */
    public function historique(Activite $activite): JsonResponse
    {
        return response()->json($activite->historique()->with('utilisateur:id,name')->get());
    }

    // ------------------------------------------------------------------

    private function regles(bool $partiel = false): array
    {
        $requis = $partiel ? 'sometimes' : 'required';

        return [
            'titre'                 => [$requis, 'string', 'max:150'],
            'description'           => ['nullable', 'string', 'max:5000'],
            'type_activite'         => [$requis, Rule::in(Activite::TYPES)],
            'date_debut'            => $partiel ? ['sometimes', 'date'] : ['required', 'date', 'after:now'],
            'date_fin'              => [$requis, 'date', 'after:date_debut'],
            'lieu_externe'          => ['nullable', 'string', 'max:150'],
            'nb_participants_prevu' => ['sometimes', 'integer', 'min:0'],
            'budget_prevu'          => ['sometimes', 'numeric', 'min:0', 'max:99999999.99'],
        ];
    }
}
