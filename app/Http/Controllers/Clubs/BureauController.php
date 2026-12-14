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
 * Gestion des membres, des bureaux de clubs, du bureau ADE et de l'historique des mandats (Aissam).
 */
class BureauController extends Controller
{
    use GereErreursMetier;

    public function __construct(
        private readonly ServiceMembres $membres,
        private readonly LecturesClubs $lectures,
    ) {
    }

    public function membresClub(Request $request): Response
    {
        $clubId = $request->query('club_id') ? (int) $request->query('club_id') : null;

        return Inertia::render(
            'President/Membres',
            $this->lectures->espaceMembresBureau($request->user(), $clubId)
        );
    }

    public function attribuerPoste(Request $request, int $etudiantId): RedirectResponse
    {
        $donnees = $request->validate([
            'club_id' => ['required', 'integer'],
            'poste_id' => ['nullable', 'integer'],
        ]);

        return $this->executer(
            function () use ($request, $etudiantId, $donnees) {
                $posteId = ! empty($donnees['poste_id']) ? (int) $donnees['poste_id'] : null;
                $mb = $this->membres->attribuerPosteBureau(
                    $request->user(),
                    (int) $donnees['club_id'],
                    $etudiantId,
                    $posteId
                );
                AuditLogger::log(
                    'BUREAU_POSTE_MODIFIE',
                    'membres_bureau_club',
                    $mb?->id,
                    $posteId ? "Attribution poste #{$posteId} à étudiant #{$etudiantId} (club #{$donnees['club_id']})" : "Fin de poste bureau pour étudiant #{$etudiantId}"
                );

                return $mb;
            },
            fn ($mb) => $mb
                ? 'Fonction du membre au sein du bureau exécutif mise à jour.'
                : 'Le membre a été retiré du bureau exécutif tout en restant membre actif.'
        );
    }

    public function bureauAde(): Response
    {
        return Inertia::render('Ade/Bureau', $this->lectures->bureauAde());
    }

    public function storeMembreAde(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'etudiant_id' => ['required', 'integer'],
            'poste_id' => ['required', 'integer'],
        ]);

        return $this->executer(
            function () use ($donnees) {
                $membre = $this->membres->ajouterOuModifierMembreAde(
                    (int) $donnees['etudiant_id'],
                    (int) $donnees['poste_id']
                );
                AuditLogger::log('ADE_BUREAU_MAJ', 'membres_ade', $membre->id, "Membre ADE étudiant #{$donnees['etudiant_id']} poste #{$donnees['poste_id']}");

                return $membre;
            },
            'Membre enregistré dans le bureau de l’ADE.'
        );
    }

    public function destroyMembreAde(int $id): RedirectResponse
    {
        return $this->executer(
            function () use ($id) {
                $membre = $this->membres->retirerMembreAde($id);
                AuditLogger::log('ADE_BUREAU_RETRAIT', 'membres_ade', $membre->id, "Clôture du mandat ADE #{$membre->id}");

                return $membre;
            },
            'Membre retiré du bureau actif de l’ADE (conservé dans l’historique).'
        );
    }
}
