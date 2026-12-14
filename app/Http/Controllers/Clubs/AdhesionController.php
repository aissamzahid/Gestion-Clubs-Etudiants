<?php

namespace App\Http\Controllers\Clubs;

use App\Http\Controllers\Activites\GereErreursMetier;
use App\Http\Controllers\Controller;
use App\Services\Clubs\LecturesClubs;
use App\Services\Clubs\ServiceMembres;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Espace étudiant (candidatures / départs) et gestion des adhésions par le bureau (Aissam).
 */
class AdhesionController extends Controller
{
    use GereErreursMetier;

    public function __construct(
        private readonly ServiceMembres $membres,
        private readonly LecturesClubs $lectures,
    ) {
    }

    public function mesClubs(Request $request): Response
    {
        return Inertia::render('Etudiant/MesClubs', $this->lectures->mesClubs($request->user()));
    }

    public function postuler(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'club_id' => ['required', 'integer'],
            'filiere' => ['nullable', 'string', 'max:100'],
            'niveau' => ['nullable', 'string', 'max:30'],
        ]);

        return $this->executer(
            function () use ($request, $donnees) {
                $adhesion = $this->membres->postuler(
                    $request->user(),
                    (int) $donnees['club_id'],
                    $donnees['filiere'] ?? null,
                    $donnees['niveau'] ?? null,
                );
                AuditLogger::log('ADHESION_DEMANDEE', 'adhesions', $adhesion->id, "Candidature envoyée au club #{$donnees['club_id']}");

                return $adhesion;
            },
            'Votre candidature a bien été transmise au bureau du club.'
        );
    }

    public function quitter(Request $request, int $id): RedirectResponse
    {
        return $this->executer(
            function () use ($request, $id) {
                $adhesion = $this->membres->quitterClub($request->user(), $id);
                AuditLogger::log('ADHESION_QUITTEE', 'adhesions', $adhesion->id, "Départ volontaire du club #{$adhesion->club_id}");

                return $adhesion;
            },
            'Votre adhésion a été clôturée et conservée dans votre historique.'
        );
    }

    public function decider(Request $request, int $id): RedirectResponse
    {
        $donnees = $request->validate([
            'decision' => ['required', 'in:VALIDEE,REFUSEE'],
        ]);

        return $this->executer(
            function () use ($request, $id, $donnees) {
                $adhesion = $this->membres->deciderAdhesion($request->user(), $id, $donnees['decision']);
                AuditLogger::log("ADHESION_{$donnees['decision']}", 'adhesions', $adhesion->id, "Adhésion #{$adhesion->id} -> {$donnees['decision']}");

                return $adhesion;
            },
            fn ($adhesion) => $adhesion->statut === 'VALIDEE'
                ? 'Candidature acceptée : l’étudiant fait désormais partie des membres actifs.'
                : 'Candidature refusée.'
        );
    }

    public function changerStatut(Request $request, int $id): RedirectResponse
    {
        $donnees = $request->validate([
            'statut' => ['required', 'in:VALIDEE,EXPIREE'],
        ]);

        return $this->executer(
            function () use ($request, $id, $donnees) {
                $adhesion = $this->membres->changerStatutMembre($request->user(), $id, $donnees['statut']);
                AuditLogger::log('MEMBRE_STATUT_MODIFIE', 'adhesions', $adhesion->id, "Statut membre #{$adhesion->id} -> {$donnees['statut']}");

                return $adhesion;
            },
            fn ($adhesion) => $adhesion->statut === 'VALIDEE'
                ? 'Le membre a été réintégré parmi les membres actifs.'
                : 'Le membre a été passé au statut inactif.'
        );
    }

    public function ajouterDirect(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'club_id' => ['required', 'integer'],
            'etudiant_id' => ['required', 'integer'],
        ]);

        return $this->executer(
            function () use ($request, $donnees) {
                $adhesion = $this->membres->ajouterMembreDirect(
                    $request->user(),
                    (int) $donnees['club_id'],
                    (int) $donnees['etudiant_id'],
                );
                AuditLogger::log('MEMBRE_AJOUTE_DIRECT', 'adhesions', $adhesion->id, "Ajout direct étudiant #{$donnees['etudiant_id']} au club #{$donnees['club_id']}");

                return $adhesion;
            },
            'L’étudiant a été ajouté aux membres actifs du club.'
        );
    }
}
