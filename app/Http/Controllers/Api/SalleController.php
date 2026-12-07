<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AppelleProcedures;
use App\Http\Controllers\Concerns\ControleAcces;
use App\Http\Controllers\Controller;
use App\Models\Salle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class SalleController extends Controller
{
    use AppelleProcedures, ControleAcces;

    /** GET /salles?disponible=1 */
    public function index(Request $request): JsonResponse
    {
        $salles = Salle::query()
            ->when($request->boolean('disponible'), fn ($q) => $q->where('disponible', true))
            ->orderBy('nom')
            ->get();

        return response()->json($salles);
    }

    /** GET /salles/disponibles?debut=...&fin=...&capacite_min=30 */
    public function disponibles(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'debut'        => ['required', 'date'],
            'fin'          => ['required', 'date', 'after:debut'],
            'capacite_min' => ['nullable', 'integer', 'min:0'],
        ]);

        $salles = $this->selectionner('salles_disponibles', [
            Carbon::parse($donnees['debut'])->format('Y-m-d H:i:s'),
            Carbon::parse($donnees['fin'])->format('Y-m-d H:i:s'),
            $donnees['capacite_min'] ?? 0,
        ]);

        return response()->json($salles);
    }

    /** POST /salles — administration */
    public function store(Request $request): JsonResponse
    {
        $this->exigerRole($request, 'ADMINISTRATION');

        $salle = Salle::create($request->validate($this->regles()));

        return response()->json($salle, 201);
    }

    /** PUT /salles/{salle} — administration (ex. mettre hors service) */
    public function update(Request $request, Salle $salle): JsonResponse
    {
        $this->exigerRole($request, 'ADMINISTRATION');

        $salle->update($request->validate($this->regles($salle)));

        return response()->json($salle->fresh());
    }

    private function regles(?Salle $salle = null): array
    {
        $requis = $salle ? 'sometimes' : 'required';

        return [
            'nom'          => [$requis, 'string', 'max:80', Rule::unique('salles', 'nom')->ignore($salle?->id)],
            'type_salle'   => ['sometimes', Rule::in(Salle::TYPES)],
            'capacite'     => [$requis, 'integer', 'min:1'],
            'localisation' => ['nullable', 'string', 'max:120'],
            'disponible'   => ['sometimes', 'boolean'],
        ];
    }
}
