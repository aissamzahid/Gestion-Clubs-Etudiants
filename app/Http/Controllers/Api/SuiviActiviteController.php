<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\ControleAcces;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Consultation : calendrier, file d'attente de la RVE, historique, suivi par club.
 * Toutes les données viennent des vues SQL (04_vues.sql).
 */
class SuiviActiviteController extends Controller
{
    use ControleAcces;

    /** GET /calendrier?du=2026-12-01&au=2026-12-31&club_id= */
    public function calendrier(Request $request): JsonResponse
    {
        $filtres = $request->validate([
            'du'      => ['nullable', 'date'],
            'au'      => ['nullable', 'date'],
            'club_id' => ['nullable', 'integer'],
        ]);

        $evenements = DB::table('v_calendrier_activites')
            ->when($filtres['du'] ?? null, fn ($q, $v) => $q->where('date_fin', '>=', $v))
            ->when($filtres['au'] ?? null, fn ($q, $v) => $q->where('date_debut', '<=', $v))
            ->when($filtres['club_id'] ?? null, fn ($q, $v) => $q->where('club_id', $v))
            ->orderBy('date_debut')
            ->get();

        return response()->json($evenements);
    }

    /** GET /activites-en-attente — activités soumises, les plus urgentes d'abord (RVE) */
    public function enAttente(Request $request): JsonResponse
    {
        $this->exigerRole($request, 'RVE');

        return response()->json(
            DB::table('v_activites_en_attente')->orderBy('date_debut')->get()
        );
    }

    /** GET /historique-demandes?activite_id=&du=&au= (RVE) */
    public function historique(Request $request): JsonResponse
    {
        $this->exigerRole($request, 'RVE');

        $filtres = $request->validate([
            'activite_id' => ['nullable', 'integer'],
            'du'          => ['nullable', 'date'],
            'au'          => ['nullable', 'date'],
        ]);

        $lignes = DB::table('v_historique_demandes')
            ->when($filtres['activite_id'] ?? null, fn ($q, $v) => $q->where('activite_id', $v))
            ->when($filtres['du'] ?? null, fn ($q, $v) => $q->where('date_changement', '>=', $v))
            ->when($filtres['au'] ?? null, fn ($q, $v) => $q->where('date_changement', '<=', $v))
            ->orderByDesc('date_changement')
            ->orderByDesc('historique_id')
            ->paginate(50);

        return response()->json($lignes);
    }

    /** GET /suivi-activites — compteurs par club (utilisable par le tableau de bord) */
    public function suivi(): JsonResponse
    {
        return response()->json(DB::table('v_suivi_activites_club')->orderBy('club')->get());
    }
}
