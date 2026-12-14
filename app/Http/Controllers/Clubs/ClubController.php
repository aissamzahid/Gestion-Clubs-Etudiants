<?php

namespace App\Http\Controllers\Clubs;

use App\Http\Controllers\Activites\GereErreursMetier;
use App\Http\Controllers\Controller;
use App\Services\Clubs\LecturesClubs;
use App\Services\Clubs\ServiceClubs;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Consultation de l'annuaire / fiche club et gestion administrative des clubs, mandats, postes et parrains (Aissam).
 */
class ClubController extends Controller
{
    use GereErreursMetier;

    public function __construct(
        private readonly ServiceClubs $clubs,
        private readonly LecturesClubs $lectures,
    ) {
    }

    public function annuaire(): Response
    {
        return Inertia::render('Common/Annuaire', $this->lectures->annuaire());
    }

    public function fiche(Request $request, int $id): Response
    {
        return Inertia::render('Common/FicheClub', $this->lectures->ficheClub($id, $request->user()));
    }

    public function controle(): Response
    {
        return Inertia::render('Administration/Controle', $this->lectures->controleAdministration());
    }

    public function store(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'nom' => ['required', 'string', 'max:120'],
            'sigle' => ['required', 'string', 'max:25'],
            'marraine_parrain_id' => ['required', 'integer'],
            'description' => ['nullable', 'string', 'max:3000'],
            'email_contact' => ['nullable', 'email', 'max:150'],
            'date_creation' => ['nullable', 'date'],
            'statut' => ['nullable', 'in:ACTIF,INACTIF,SUSPENDU'],
        ]);

        return $this->executer(
            function () use ($donnees) {
                $club = $this->clubs->creerClub($donnees);
                AuditLogger::log('CLUB_CREE', 'clubs', $club->id, "Création du club {$club->nom} ({$club->sigle})");

                return $club;
            },
            fn ($club) => "Club « {$club->nom} » créé avec succès."
        );
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $donnees = $request->validate([
            'nom' => ['sometimes', 'required', 'string', 'max:120'],
            'sigle' => ['sometimes', 'required', 'string', 'max:25'],
            'marraine_parrain_id' => ['sometimes', 'required', 'integer'],
            'description' => ['nullable', 'string', 'max:3000'],
            'email_contact' => ['nullable', 'email', 'max:150'],
            'date_creation' => ['nullable', 'date'],
            'statut' => ['sometimes', 'in:ACTIF,INACTIF,SUSPENDU'],
        ]);

        return $this->executer(
            function () use ($request, $id, $donnees) {
                $club = $this->clubs->modifierClub($request->user(), $id, $donnees);
                AuditLogger::log('CLUB_MODIFIE', 'clubs', $club->id, "Mise à jour du club {$club->nom}");

                return $club;
            },
            fn ($club) => "Informations du club « {$club->nom} » mises à jour."
        );
    }

    public function changerStatut(Request $request, int $id): RedirectResponse
    {
        $donnees = $request->validate([
            'statut' => ['required', 'in:ACTIF,INACTIF,SUSPENDU'],
        ]);

        return $this->executer(
            function () use ($id, $donnees) {
                $club = $this->clubs->changerStatutClub($id, $donnees['statut']);
                AuditLogger::log('CLUB_STATUT_MODIFIE', 'clubs', $club->id, "Statut de {$club->sigle} passé à {$club->statut}");

                return $club;
            },
            fn ($club) => "Statut du club « {$club->sigle} » mis à jour ({$club->statut})."
        );
    }

    public function storeMandat(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'libelle' => ['required', 'string', 'max:30'],
            'date_debut' => ['required', 'date'],
            'date_fin' => ['required', 'date', 'after:date_debut'],
            'est_courant' => ['sometimes', 'boolean'],
        ]);

        return $this->executer(
            function () use ($donnees) {
                $mandat = $this->clubs->creerMandat($donnees);
                AuditLogger::log('MANDAT_CREE', 'mandats', $mandat->id, "Nouveau mandat {$mandat->libelle}");

                return $mandat;
            },
            fn ($mandat) => "Mandat « {$mandat->libelle} » enregistré."
        );
    }

    public function activerMandat(int $id): RedirectResponse
    {
        return $this->executer(
            function () use ($id) {
                $mandat = $this->clubs->activerMandat($id);
                AuditLogger::log('MANDAT_ACTIVE', 'mandats', $mandat->id, "Mandat courant basculé sur {$mandat->libelle}");

                return $mandat;
            },
            fn ($mandat) => "Le mandat « {$mandat->libelle} » est désormais le mandat courant."
        );
    }

    public function storePoste(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'code' => ['required', 'string', 'max:40'],
            'libelle' => ['required', 'string', 'max:100'],
            'niveau_hierarchique' => ['required', 'integer', 'min:1', 'max:100'],
            'portee' => ['required', 'in:CLUB,ADE,COMMUN'],
        ]);

        return $this->executer(
            function () use ($donnees) {
                $poste = $this->clubs->creerPoste($donnees);
                AuditLogger::log('POSTE_CREE', 'postes', $poste->id, "Poste {$poste->code} ({$poste->libelle}) créé");

                return $poste;
            },
            fn ($poste) => "Fonction « {$poste->libelle} » ajoutée."
        );
    }

    public function storeParrain(Request $request): RedirectResponse
    {
        $donnees = $request->validate([
            'nom' => ['required', 'string', 'max:80'],
            'prenom' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:150'],
            'telephone' => ['nullable', 'string', 'max:25'],
            'departement' => ['required', 'string', 'max:120'],
            'grade' => ['nullable', 'string', 'max:80'],
            'type_encadrant' => ['required', 'in:MARRAINE,PARRAIN'],
        ]);

        return $this->executer(
            function () use ($donnees) {
                $parrain = $this->clubs->creerParrain($donnees);
                AuditLogger::log('PARRAIN_CREE', 'marraines_parrains', $parrain->id, "Encadrant(e) {$parrain->prenom} {$parrain->nom} enregistré(e)");

                return $parrain;
            },
            fn ($parrain) => "Encadrant(e) « {$parrain->prenom} {$parrain->nom} » enregistré(e)."
        );
    }
}
