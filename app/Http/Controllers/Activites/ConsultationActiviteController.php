<?php

namespace App\Http\Controllers\Activites;

use App\Http\Controllers\Controller;
use App\Services\Activites\LecturesActivites;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pages communes : fiche d'une activité, calendrier global, historique.
 */
class ConsultationActiviteController extends Controller
{
    public function __construct(private readonly LecturesActivites $lectures)
    {
    }

    public function fiche(Request $request, int $id): Response
    {
        return Inertia::render('Common/FicheActivite', [
            'id' => $id,
            'activite' => $this->lectures->fiche($id, $request->user()),
        ]);
    }

    public function calendrier(): Response
    {
        return Inertia::render('Common/Calendrier', $this->lectures->calendrier());
    }

    public function historique(): Response
    {
        return Inertia::render('Common/Historique', $this->lectures->historique());
    }

    public function historiqueVieEstudiantine(): Response
    {
        return Inertia::render('VieEstudiantine/Historique', $this->lectures->historique());
    }
}
