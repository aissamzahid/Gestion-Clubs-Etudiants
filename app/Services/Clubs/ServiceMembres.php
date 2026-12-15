<?php

namespace App\Services\Clubs;

use App\Models\Adhesion;
use App\Models\Club;
use App\Models\Etudiant;
use App\Models\Mandat;
use App\Models\MembreAde;
use App\Models\MembreBureauClub;
use App\Models\Notification;
use App\Models\Poste;
use App\Models\Role;
use App\Models\User;
use App\Services\Activites\Perimetre;
use App\Services\Activites\RegleMetierException;
use App\Support\AuditLogger;
use Illuminate\Support\Facades\DB;

/**
 * Opérations métier sur les étudiants, adhésions, bureaux des clubs et bureau ADE (Aissam).
 */
class ServiceMembres
{
    public function __construct(private readonly Perimetre $perimetre)
    {
    }

    /**
     * Retrouve le profil Etudiant lié au compte utilisateur ou le crée automatiquement
     * lors d'une première candidature (filière/niveau renseignés).
     */
    public function obtenirOuCreerProfilEtudiant(User $user, ?string $filiere = null, ?string $niveau = null): Etudiant
    {
        $etudiant = Etudiant::where('utilisateur_id', $user->id)
            ->orWhere('email', $user->email)
            ->first();

        if ($etudiant) {
            if (! $etudiant->utilisateur_id) {
                $etudiant->utilisateur_id = $user->id;
            }
            if ($filiere && trim($filiere) !== '') {
                $etudiant->filiere = trim($filiere);
            }
            if ($niveau && trim($niveau) !== '') {
                $etudiant->niveau = trim($niveau);
            }
            $etudiant->save();

            return $etudiant;
        }

        $suffixe = str_pad((string) $user->id, 6, '0', STR_PAD_LEFT);

        return Etudiant::create([
            'utilisateur_id' => $user->id,
            'cne' => 'ETU'.$suffixe,
            'code_apogee' => 'APG'.$suffixe,
            'nom' => $user->nom,
            'prenom' => $user->prenom,
            'email' => $user->email,
            'telephone' => $user->telephone,
            'filiere' => $filiere && trim($filiere) !== '' ? trim($filiere) : 'Cycle Ingénieur',
            'niveau' => $niveau && trim($niveau) !== '' ? trim($niveau) : '1ère année CI',
        ]);
    }

    public function postuler(User $user, int $clubId, ?string $filiere = null, ?string $niveau = null): Adhesion
    {
        $club = Club::find($clubId);
        if (! $club) {
            throw new RegleMetierException('Club introuvable.');
        }
        if ($club->statut !== Club::STATUT_ACTIF) {
            throw new RegleMetierException("Les adhésions au club « {$club->nom} » sont fermées (statut : {$club->statut}).");
        }

        $mandatId = $this->perimetre->mandatCourantId();
        $etudiant = $this->obtenirOuCreerProfilEtudiant($user, $filiere, $niveau);

        return DB::transaction(function () use ($club, $etudiant, $mandatId) {
            $existante = Adhesion::where('club_id', $club->id)
                ->where('etudiant_id', $etudiant->id)
                ->where('mandat_id', $mandatId)
                ->first();

            if ($existante) {
                if ($existante->statut === Adhesion::STATUT_VALIDEE) {
                    throw new RegleMetierException("Vous êtes déjà membre actif du club « {$club->nom} » pour ce mandat.");
                }
                if ($existante->statut === Adhesion::STATUT_EN_ATTENTE) {
                    throw new RegleMetierException("Votre candidature pour « {$club->nom} » est déjà en cours d’examen.");
                }

                $existante->update([
                    'statut' => Adhesion::STATUT_EN_ATTENTE,
                    'date_adhesion' => now()->toDateString(),
                ]);
                $adhesion = $existante->fresh();
            } else {
                $adhesion = Adhesion::create([
                    'club_id' => $club->id,
                    'etudiant_id' => $etudiant->id,
                    'mandat_id' => $mandatId,
                    'date_adhesion' => now()->toDateString(),
                    'statut' => Adhesion::STATUT_EN_ATTENTE,
                ]);
            }

            $this->notifierBureau($club, $mandatId, 'Nouvelle candidature', "{$etudiant->prenom} {$etudiant->nom} souhaite rejoindre {$club->sigle}.");

            return $adhesion;
        });
    }

    public function quitterClub(User $user, int $adhesionId): Adhesion
    {
        $etudiant = Etudiant::where('utilisateur_id', $user->id)
            ->orWhere('email', $user->email)
            ->first();

        if (! $etudiant) {
            throw new RegleMetierException('Profil étudiant introuvable.');
        }

        $adhesion = Adhesion::with('club')
            ->where('id', $adhesionId)
            ->where('etudiant_id', $etudiant->id)
            ->first();

        if (! $adhesion) {
            throw new RegleMetierException('Adhésion introuvable.');
        }

        if ($adhesion->statut !== Adhesion::STATUT_VALIDEE && $adhesion->statut !== Adhesion::STATUT_EN_ATTENTE) {
            throw new RegleMetierException('Cette adhésion est déjà clôturée.');
        }

        return DB::transaction(function () use ($adhesion) {
            $adhesion->statut = Adhesion::STATUT_EXPIREE;
            $adhesion->save();

            $membre = $this->membreActifPourAdhesion($adhesion);
            if ($membre) {
                $this->cloturerPosteBureau($membre);
            }

            return $adhesion;
        });
    }

    public function deciderAdhesion(User $acteur, int $adhesionId, string $decision): Adhesion
    {
        if (! in_array($decision, [Adhesion::STATUT_VALIDEE, Adhesion::STATUT_REFUSEE], true)) {
            throw new RegleMetierException('Décision invalide (attendu : VALIDEE ou REFUSEE).');
        }

        $adhesion = Adhesion::with(['club', 'etudiant'])->find($adhesionId);
        if (! $adhesion) {
            throw new RegleMetierException('Demande d’adhésion introuvable.');
        }

        $this->exigerAutorisationClub($acteur, (int) $adhesion->club_id);

        if ($adhesion->statut !== Adhesion::STATUT_EN_ATTENTE) {
            throw new RegleMetierException('Seule une demande en attente peut être acceptée ou refusée.');
        }

        $adhesion->statut = $decision;
        $adhesion->save();

        if ($adhesion->etudiant?->utilisateur_id) {
            Notification::create([
                'utilisateur_id' => $adhesion->etudiant->utilisateur_id,
                'titre' => $decision === Adhesion::STATUT_VALIDEE ? 'Adhésion acceptée' : 'Adhésion refusée',
                'message' => $decision === Adhesion::STATUT_VALIDEE
                    ? "Votre adhésion au club {$adhesion->club->nom} a été validée par le bureau."
                    : "Votre demande d’adhésion au club {$adhesion->club->nom} n’a pas été retenue.",
                'type_notification' => $decision === Adhesion::STATUT_VALIDEE ? 'VALIDATION' : 'REFUS',
                'est_lu' => false,
            ]);
        }

        return $adhesion;
    }

    public function changerStatutMembre(User $acteur, int $adhesionId, string $statut): Adhesion
    {
        if (! in_array($statut, [Adhesion::STATUT_VALIDEE, Adhesion::STATUT_EXPIREE], true)) {
            throw new RegleMetierException('Statut cible invalide.');
        }

        $adhesion = Adhesion::with('club')->find($adhesionId);
        if (! $adhesion) {
            throw new RegleMetierException('Adhésion introuvable.');
        }

        $this->exigerAutorisationClub($acteur, (int) $adhesion->club_id);

        return DB::transaction(function () use ($acteur, $adhesion, $statut) {
            $membre = $statut === Adhesion::STATUT_EXPIREE ? $this->membreActifPourAdhesion($adhesion) : null;
            if ($membre?->poste?->code === Poste::PRESIDENT && ! $acteur->isAdmin()) {
                throw new RegleMetierException('Seul l’administrateur peut mettre fin à l’adhésion du président en exercice.');
            }

            $adhesion->statut = $statut;
            $adhesion->save();

            if ($membre) {
                $this->cloturerPosteBureau($membre);
            }

            return $adhesion;
        });
    }

    public function ajouterMembreDirect(User $acteur, int $clubId, int $etudiantId): Adhesion
    {
        $this->exigerAutorisationClub($acteur, $clubId);

        $club = Club::find($clubId);
        $etudiant = Etudiant::find($etudiantId);
        if (! $club || ! $etudiant) {
            throw new RegleMetierException('Club ou étudiant introuvable.');
        }

        $mandatId = $this->perimetre->mandatCourantId();

        return Adhesion::updateOrCreate(
            [
                'club_id' => $club->id,
                'etudiant_id' => $etudiant->id,
                'mandat_id' => $mandatId,
            ],
            [
                'date_adhesion' => now()->toDateString(),
                'statut' => Adhesion::STATUT_VALIDEE,
            ]
        );
    }

    /**
     * Attribue ou modifie un poste au sein du bureau du club pour le mandat courant.
     * Si $posteId est null, l'étudiant devient simple membre actif (le poste en cours est clôturé).
     */
    public function attribuerPosteBureau(
        User $acteur,
        int $clubId,
        int $etudiantId,
        ?int $posteId,
        ?int $mandatAttendu = null,
        ?int $presidenceARemplacer = null,
    ): ?MembreBureauClub {
        $this->exigerAutorisationClub($acteur, $clubId);

        return DB::transaction(function () use ($acteur, $clubId, $etudiantId, $posteId, $mandatAttendu, $presidenceARemplacer) {
            $club = Club::lockForUpdate()->findOrFail($clubId);
            $mandat = Mandat::where('est_courant', true)->orderByDesc('date_debut')->lockForUpdate()->first();

            if (! $mandat || ($mandatAttendu !== null && $mandatAttendu !== (int) $mandat->id)) {
                throw new RegleMetierException('Le mandat courant a changé ou n’est pas défini. Actualisez la page.');
            }

            $adhesion = Adhesion::where('club_id', $clubId)
                ->where('etudiant_id', $etudiantId)
                ->where('mandat_id', $mandat->id)
                ->lockForUpdate()
                ->first();

            if ($adhesion?->statut !== Adhesion::STATUT_VALIDEE) {
                throw new RegleMetierException('L’étudiant doit avoir une adhésion validée dans ce club pour le mandat courant.');
            }

            $membre = MembreBureauClub::firstOrNew([
                'club_id' => $clubId,
                'etudiant_id' => $etudiantId,
                'mandat_id' => $mandat->id,
            ]);
            $poste = $posteId === null ? null : Poste::find($posteId);
            if ($posteId !== null && (! $poste || ! in_array($poste->portee, [Poste::PORTEE_CLUB, Poste::PORTEE_COMMUN], true))) {
                throw new RegleMetierException('Ce poste n’est pas applicable au bureau d’un club.');
            }

            $exercePresidence = $membre->est_actif && $membre->poste?->code === Poste::PRESIDENT;
            if (! $acteur->isAdmin() && ($exercePresidence || $poste?->code === Poste::PRESIDENT)) {
                throw new RegleMetierException('Seul l’administrateur peut attribuer ou modifier la présidence d’un club.');
            }

            if (! $poste) {
                if ($membre->est_actif) {
                    $this->cloturerPosteBureau($membre);
                }

                return null;
            }

            if ($club->statut !== Club::STATUT_ACTIF) {
                throw new RegleMetierException('L’attribution d’un poste est réservée aux clubs actifs.');
            }

            if ($poste->code === Poste::PRESIDENT) {
                $this->transfererPresidence($acteur, $membre, $poste, $presidenceARemplacer);
            }

            if ($membre->est_actif && (int) $membre->poste_id === (int) $poste->id) {
                return $membre;
            }

            $membre->fill([
                'poste_id' => $poste->id,
                'date_debut' => max(now()->toDateString(), $mandat->date_debut->toDateString()),
                'date_fin' => null,
                'est_actif' => true,
            ])->save();

            return $membre;
        });
    }

    public function affecterCompteAuBureau(User $acteur, User $compte, int $clubId, int $posteId, int $mandatId, ?int $presidenceARemplacer): MembreBureauClub
    {
        $etudiant = Etudiant::where('utilisateur_id', $compte->id)->first()
            ?? Etudiant::whereNull('utilisateur_id')->where('email', $compte->email)->lockForUpdate()->first();

        if (! $etudiant) {
            throw new RegleMetierException('Ce compte doit être lié à un étudiant ayant une adhésion validée dans ce club.');
        }

        $membre = $this->attribuerPosteBureau($acteur, $clubId, $etudiant->id, $posteId, $mandatId, $presidenceARemplacer);
        if ($etudiant->utilisateur_id === null) {
            $etudiant->update(['utilisateur_id' => $compte->id]);
        }

        return $membre;
    }

    public function cloturerBureauxCourants(User $compte): void
    {
        MembreBureauClub::whereHas('etudiant', fn ($query) => $query->where('utilisateur_id', $compte->id))
            ->whereHas('mandat', fn ($query) => $query->where('est_courant', true))
            ->where('est_actif', true)
            ->get()
            ->each(fn (MembreBureauClub $membre) => $this->cloturerPosteBureau($membre));
    }

    private function transfererPresidence(User $acteur, MembreBureauClub $membre, Poste $poste, ?int $presidenceARemplacer): void
    {
        $sortants = MembreBureauClub::where('club_id', $membre->club_id)
            ->where('mandat_id', $membre->mandat_id)
            ->where('poste_id', $poste->id)
            ->where('etudiant_id', '!=', $membre->etudiant_id)
            ->where('est_actif', true)
            ->lockForUpdate()
            ->get();

        if ($sortants->isEmpty() && $presidenceARemplacer === null) {
            return;
        }

        $sortant = $sortants->first();
        if ($sortants->count() !== 1 || (int) $sortant->id !== $presidenceARemplacer) {
            throw new RegleMetierException('Confirmez le remplacement de la présidence en cours depuis la gestion des utilisateurs.');
        }

        $this->cloturerPosteBureau($sortant);
        AuditLogger::log(
            'PRESIDENCE_CLUB_TRANSFEREE',
            'membres_bureau_club',
            $sortant->id,
            "Club #{$membre->club_id}, mandat #{$membre->mandat_id}, nouvelle présidence : étudiant #{$membre->etudiant_id}",
            $acteur->id,
        );
    }

    private function membreActifPourAdhesion(Adhesion $adhesion): ?MembreBureauClub
    {
        return MembreBureauClub::where('club_id', $adhesion->club_id)
            ->where('etudiant_id', $adhesion->etudiant_id)
            ->where('mandat_id', $adhesion->mandat_id)
            ->where('est_actif', true)
            ->first();
    }

    private function cloturerPosteBureau(MembreBureauClub $membre): void
    {
        $membre->update([
            'est_actif' => false,
            'date_fin' => max(now()->toDateString(), $membre->date_debut->toDateString()),
        ]);

        $compte = $membre->etudiant?->utilisateur;
        if ($compte?->hasRole(Role::BUREAU_CLUB) && ! $this->perimetre->clubDuBureau($compte->id)) {
            $compte->update(['role_id' => Role::where('code', Role::ETUDIANT)->firstOrFail()->id]);
        }
    }

    public function ajouterOuModifierMembreAde(int $etudiantId, int $posteId): MembreAde
    {
        $etudiant = Etudiant::find($etudiantId);
        if (! $etudiant) {
            throw new RegleMetierException('Étudiant introuvable.');
        }

        $poste = Poste::find($posteId);
        if (! $poste || ! in_array($poste->portee, [Poste::PORTEE_ADE, Poste::PORTEE_COMMUN], true)) {
            throw new RegleMetierException('Ce poste n’est pas applicable au bureau de l’ADE.');
        }

        $mandatId = $this->perimetre->mandatCourantId();
        $mandat = Mandat::findOrFail($mandatId);

        return MembreAde::updateOrCreate(
            [
                'etudiant_id' => $etudiant->id,
                'mandat_id' => $mandatId,
            ],
            [
                'poste_id' => $poste->id,
                'date_debut' => now()->toDateString() < $mandat->date_debut->toDateString()
                    ? $mandat->date_debut->toDateString()
                    : now()->toDateString(),
                'date_fin' => null,
                'est_actif' => true,
            ]
        );
    }

    public function retirerMembreAde(int $membreAdeId): MembreAde
    {
        $membre = MembreAde::find($membreAdeId);
        if (! $membre) {
            throw new RegleMetierException('Membre ADE introuvable.');
        }

        $membre->est_actif = false;
        $membre->date_fin = now()->toDateString();
        $membre->save();

        return $membre;
    }

    private function exigerAutorisationClub(User $acteur, int $clubId): void
    {
        if ($acteur->isAdmin()) {
            return;
        }

        if (! $this->perimetre->clubDuBureau($acteur->id, $clubId)) {
            throw new RegleMetierException('Action refusée : vous n’appartenez pas au bureau de ce club.');
        }
    }

    private function notifierBureau(Club $club, int $mandatId, string $titre, string $message): void
    {
        $userIds = MembreBureauClub::query()
            ->join('etudiants', 'etudiants.id', '=', 'membres_bureau_club.etudiant_id')
            ->where('membres_bureau_club.club_id', $club->id)
            ->where('membres_bureau_club.mandat_id', $mandatId)
            ->where('membres_bureau_club.est_actif', true)
            ->whereNotNull('etudiants.utilisateur_id')
            ->pluck('etudiants.utilisateur_id')
            ->unique();

        foreach ($userIds as $uid) {
            Notification::create([
                'utilisateur_id' => $uid,
                'titre' => $titre,
                'message' => $message,
                'type_notification' => 'INFO',
                'est_lu' => false,
            ]);
        }
    }
}
