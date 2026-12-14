<?php

namespace App\Services\Clubs;

use App\Models\Club;
use App\Models\Mandat;
use App\Models\MarraineParrain;
use App\Models\Poste;
use App\Models\User;
use App\Services\Activites\Perimetre;
use App\Services\Activites\RegleMetierException;
use Illuminate\Support\Facades\DB;

/**
 * Opérations métier sur les clubs, mandats, postes et encadreurs (Aissam).
 */
class ServiceClubs
{
    public function __construct(private readonly Perimetre $perimetre)
    {
    }

    public function creerClub(array $donnees): Club
    {
        $nom = trim((string) $donnees['nom']);
        $sigle = strtoupper(trim((string) $donnees['sigle']));

        if (Club::where('nom', $nom)->exists()) {
            throw new RegleMetierException("Un club portant le nom « {$nom} » existe déjà.");
        }
        if (Club::where('sigle', $sigle)->exists()) {
            throw new RegleMetierException("Le sigle « {$sigle} » est déjà attribué à un autre club.");
        }

        $parrain = MarraineParrain::find((int) $donnees['marraine_parrain_id']);
        if (! $parrain) {
            throw new RegleMetierException('L’enseignant(e) parrain/marraine sélectionné(e) est introuvable.');
        }

        $statut = (string) ($donnees['statut'] ?? Club::STATUT_ACTIF);
        $this->validerStatutClub($statut);

        return Club::create([
            'marraine_parrain_id' => $parrain->id,
            'nom' => $nom,
            'sigle' => $sigle,
            'description' => $donnees['description'] ?? null,
            'email_contact' => $donnees['email_contact'] ?? null,
            'logo_url' => $donnees['logo_url'] ?? null,
            'date_creation' => $donnees['date_creation'] ?? now()->toDateString(),
            'statut' => $statut,
        ]);
    }

    public function modifierClub(User $acteur, int $clubId, array $donnees): Club
    {
        $club = Club::find($clubId);
        if (! $club) {
            throw new RegleMetierException('Club introuvable.');
        }

        $estAdministration = $acteur->isAdmin()
            || $acteur->hasRole('RESPONSABLE_VIE_ESTUDIANTINE', 'VICE_DIRECTEUR', 'SECRETAIRE_GENERALE');

        if (! $estAdministration) {
            $clubBureau = $this->perimetre->clubDuBureau($acteur->id);
            if (! $clubBureau || (int) $clubBureau->id !== $club->id) {
                throw new RegleMetierException('Vous ne pouvez modifier que les informations de votre propre club.');
            }
        }

        if (isset($donnees['nom'])) {
            $nom = trim((string) $donnees['nom']);
            if (Club::where('nom', $nom)->where('id', '!=', $club->id)->exists()) {
                throw new RegleMetierException("Un autre club utilise déjà le nom « {$nom} ».");
            }
            $club->nom = $nom;
        }

        if (isset($donnees['sigle']) && $estAdministration) {
            $sigle = strtoupper(trim((string) $donnees['sigle']));
            if (Club::where('sigle', $sigle)->where('id', '!=', $club->id)->exists()) {
                throw new RegleMetierException("Un autre club utilise déjà le sigle « {$sigle} ».");
            }
            $club->sigle = $sigle;
        }

        if (isset($donnees['marraine_parrain_id']) && $estAdministration) {
            $parrain = MarraineParrain::find((int) $donnees['marraine_parrain_id']);
            if (! $parrain) {
                throw new RegleMetierException('Parrain / marraine introuvable.');
            }
            $club->marraine_parrain_id = $parrain->id;
        }

        if (array_key_exists('description', $donnees)) {
            $club->description = $donnees['description'];
        }
        if (array_key_exists('email_contact', $donnees)) {
            $club->email_contact = $donnees['email_contact'];
        }
        if (array_key_exists('logo_url', $donnees)) {
            $club->logo_url = $donnees['logo_url'];
        }
        if (isset($donnees['date_creation']) && $estAdministration) {
            $club->date_creation = $donnees['date_creation'];
        }
        if (isset($donnees['statut']) && $estAdministration) {
            $this->validerStatutClub((string) $donnees['statut']);
            $club->statut = $donnees['statut'];
        }

        $club->save();

        return $club;
    }

    public function changerStatutClub(int $clubId, string $nouveauStatut): Club
    {
        $this->validerStatutClub($nouveauStatut);

        $club = Club::find($clubId);
        if (! $club) {
            throw new RegleMetierException('Club introuvable.');
        }

        $club->statut = $nouveauStatut;
        $club->save();

        return $club;
    }

    public function creerMandat(array $donnees): Mandat
    {
        $libelle = trim((string) $donnees['libelle']);
        if (Mandat::where('libelle', $libelle)->exists()) {
            throw new RegleMetierException("Le mandat « {$libelle} » existe déjà.");
        }

        if (strtotime((string) $donnees['date_fin']) <= strtotime((string) $donnees['date_debut'])) {
            throw new RegleMetierException('La date de fin du mandat doit être postérieure à la date de début.');
        }

        $estCourant = (bool) ($donnees['est_courant'] ?? false);

        return DB::transaction(function () use ($libelle, $donnees, $estCourant) {
            if ($estCourant) {
                Mandat::query()->update(['est_courant' => false]);
            }

            return Mandat::create([
                'libelle' => $libelle,
                'date_debut' => $donnees['date_debut'],
                'date_fin' => $donnees['date_fin'],
                'est_courant' => $estCourant,
            ]);
        });
    }

    public function activerMandat(int $mandatId): Mandat
    {
        $mandat = Mandat::find($mandatId);
        if (! $mandat) {
            throw new RegleMetierException('Mandat introuvable.');
        }

        return DB::transaction(function () use ($mandat) {
            Mandat::where('id', '!=', $mandat->id)->update(['est_courant' => false]);
            $mandat->est_courant = true;
            $mandat->save();

            return $mandat;
        });
    }

    public function creerPoste(array $donnees): Poste
    {
        $code = strtoupper(trim((string) $donnees['code']));
        if (Poste::where('code', $code)->exists()) {
            throw new RegleMetierException("Le code de poste « {$code} » existe déjà.");
        }

        return Poste::create([
            'code' => $code,
            'libelle' => trim((string) $donnees['libelle']),
            'niveau_hierarchique' => (int) ($donnees['niveau_hierarchique'] ?? 10),
            'portee' => (string) ($donnees['portee'] ?? Poste::PORTEE_COMMUN),
        ]);
    }

    public function creerParrain(array $donnees): MarraineParrain
    {
        $email = strtolower(trim((string) $donnees['email']));
        if (MarraineParrain::where('email', $email)->exists()) {
            throw new RegleMetierException("Un(e) encadrant(e) avec l’email « {$email} » existe déjà.");
        }

        $userId = User::where('email', $email)->value('id');

        return MarraineParrain::create([
            'utilisateur_id' => $userId,
            'nom' => trim((string) $donnees['nom']),
            'prenom' => trim((string) $donnees['prenom']),
            'email' => $email,
            'telephone' => $donnees['telephone'] ?? null,
            'departement' => trim((string) $donnees['departement']),
            'grade' => $donnees['grade'] ?? null,
            'type_encadrant' => (string) ($donnees['type_encadrant'] ?? MarraineParrain::TYPE_PARRAIN),
        ]);
    }

    private function validerStatutClub(string $statut): void
    {
        if (! in_array($statut, [Club::STATUT_ACTIF, Club::STATUT_INACTIF, Club::STATUT_SUSPENDU], true)) {
            throw new RegleMetierException('Statut de club invalide (attendu : ACTIF, INACTIF ou SUSPENDU).');
        }
    }
}
