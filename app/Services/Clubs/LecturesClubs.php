<?php

namespace App\Services\Clubs;

use App\Models\Adhesion;
use App\Models\Club;
use App\Models\Etudiant;
use App\Models\Mandat;
use App\Models\MarraineParrain;
use App\Models\MembreAde;
use App\Models\MembreBureauClub;
use App\Models\Poste;
use App\Models\User;
use App\Services\Activites\Perimetre;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lectures pour les pages React du module Clubs, Membres & Bureaux (Aissam).
 * Tolère une base vide (ex. tests RBAC isolés) sans erreur SQL.
 */
class LecturesClubs
{
    public function __construct(private readonly Perimetre $perimetre)
    {
    }

    private function tablesDisponibles(): bool
    {
        return Schema::hasTable('clubs')
            && Schema::hasTable('mandats')
            && Schema::hasTable('adhesions')
            && Schema::hasTable('membres_bureau_club');
    }

    private function mandatCourant(): ?Mandat
    {
        if (! Schema::hasTable('mandats')) {
            return null;
        }

        return Mandat::where('est_courant', true)
            ->orderByDesc('date_debut')
            ->first()
            ?? Mandat::orderByDesc('date_debut')->first();
    }

    public function annuaire(): array
    {
        if (! $this->tablesDisponibles()) {
            return [
                'clubs' => [],
                'bureauAde' => [],
                'mandatCourant' => null,
                'kpis' => ['clubsActifs' => 0, 'totalAdherents' => 0, 'totalBureauAde' => 0],
            ];
        }

        $mandat = $this->mandatCourant();
        $mandatId = $mandat?->id;

        $clubsRows = Club::with('marraineParrain')->orderBy('nom')->get();

        $adherentsParClub = $mandatId
            ? Adhesion::where('mandat_id', $mandatId)
                ->where('statut', Adhesion::STATUT_VALIDEE)
                ->selectRaw('club_id, COUNT(*) as total')
                ->groupBy('club_id')
                ->pluck('total', 'club_id')
            : collect();

        $presidentsParClub = $mandatId
            ? MembreBureauClub::with(['etudiant', 'poste'])
                ->where('mandat_id', $mandatId)
                ->where('est_actif', true)
                ->get()
                ->sortBy(fn ($m) => $m->poste?->niveau_hierarchique ?? 99)
                ->groupBy('club_id')
                ->map(fn ($items) => $items->first())
            : collect();

        $clubs = $clubsRows->map(function (Club $c) use ($adherentsParClub, $presidentsParClub) {
            $leader = $presidentsParClub->get($c->id);
            $parrain = $c->marraineParrain;

            return [
                'id' => $c->id,
                'nom' => $c->nom,
                'sigle' => $c->sigle,
                'description' => $c->description,
                'email_contact' => $c->email_contact,
                'date_creation' => $c->date_creation?->format('Y-m-d'),
                'annee_creation' => $c->date_creation?->format('Y'),
                'statut' => $c->statut,
                'parrain' => $parrain
                    ? ($parrain->type_encadrant === 'MARRAINE' ? 'Mme. ' : 'Pr. ').$parrain->prenom.' '.$parrain->nom
                    : 'Non assigné',
                'president' => $leader?->etudiant
                    ? $leader->etudiant->prenom.' '.$leader->etudiant->nom
                    : 'À désigner',
                'membres' => (int) ($adherentsParClub->get($c->id) ?? 0),
            ];
        })->values()->all();

        $bureauAde = $mandatId
            ? MembreAde::with(['etudiant', 'poste'])
                ->where('mandat_id', $mandatId)
                ->where('est_actif', true)
                ->get()
                ->sortBy(fn ($m) => $m->poste?->niveau_hierarchique ?? 99)
                ->map(fn (MembreAde $m) => [
                    'id' => $m->id,
                    'nom' => trim(($m->etudiant?->prenom ?? '').' '.($m->etudiant?->nom ?? '')),
                    'poste' => $m->poste?->libelle ?? 'Membre',
                    'filiere' => trim(($m->etudiant?->filiere ?? '').' • '.($m->etudiant?->niveau ?? ''), ' •'),
                    'initiales' => mb_strtoupper(
                        mb_substr($m->etudiant?->prenom ?? '', 0, 1).mb_substr($m->etudiant?->nom ?? '', 0, 1)
                    ),
                ])
                ->values()
                ->all()
            : [];

        return [
            'clubs' => $clubs,
            'bureauAde' => $bureauAde,
            'mandatCourant' => $mandat?->libelle,
            'kpis' => [
                'clubsActifs' => $clubsRows->where('statut', Club::STATUT_ACTIF)->count(),
                'totalAdherents' => (int) $adherentsParClub->sum(),
                'totalBureauAde' => count($bureauAde),
            ],
        ];
    }

    public function ficheClub(int $clubId, ?User $user = null): array
    {
        if (! $this->tablesDisponibles()) {
            return ['id' => $clubId, 'club' => null];
        }

        $clubModel = Club::with('marraineParrain')->find($clubId);
        if (! $clubModel) {
            return ['id' => $clubId, 'club' => null];
        }

        $mandat = $this->mandatCourant();
        $mandatId = $mandat?->id;

        $membresActifs = $mandatId
            ? Adhesion::with('etudiant')
                ->where('club_id', $clubModel->id)
                ->where('mandat_id', $mandatId)
                ->where('statut', Adhesion::STATUT_VALIDEE)
                ->get()
                ->map(fn (Adhesion $a) => [
                    'id' => $a->etudiant?->id,
                    'nom' => trim(($a->etudiant?->prenom ?? '').' '.($a->etudiant?->nom ?? '')),
                    'filiere' => $a->etudiant?->filiere,
                    'niveau' => $a->etudiant?->niveau,
                    'date_adhesion' => $a->date_adhesion?->format('d/m/Y'),
                ])
                ->values()
                ->all()
            : [];

        $bureaux = MembreBureauClub::with(['etudiant', 'poste', 'mandat'])
            ->where('club_id', $clubModel->id)
            ->get();

        $bureauActuel = $bureaux
            ->filter(fn (MembreBureauClub $m) => $mandatId && (int) $m->mandat_id === (int) $mandatId && $m->est_actif)
            ->sortBy(fn (MembreBureauClub $m) => $m->poste?->niveau_hierarchique ?? 99)
            ->map(fn (MembreBureauClub $m) => [
                'id' => $m->id,
                'nom' => trim(($m->etudiant?->prenom ?? '').' '.($m->etudiant?->nom ?? '')),
                'role' => $m->poste?->libelle ?? 'Membre du bureau',
                'filiere' => trim(($m->etudiant?->filiere ?? '').' • '.($m->etudiant?->niveau ?? ''), ' •'),
            ])
            ->values()
            ->all();

        $historiqueMandats = $bureaux
            ->groupBy('mandat_id')
            ->map(function ($items) {
                $mandatObj = $items->first()?->mandat;

                return [
                    'mandat_id' => $mandatObj?->id,
                    'mandat' => $mandatObj?->libelle ?? 'Mandat',
                    'est_courant' => (bool) ($mandatObj?->est_courant ?? false),
                    'membres' => $items
                        ->sortBy(fn ($m) => $m->poste?->niveau_hierarchique ?? 99)
                        ->map(fn (MembreBureauClub $m) => [
                            'id' => $m->id,
                            'nom' => trim(($m->etudiant?->prenom ?? '').' '.($m->etudiant?->nom ?? '')),
                            'poste' => $m->poste?->libelle ?? 'Membre',
                            'filiere' => $m->etudiant?->filiere,
                            'periode' => trim(($m->date_debut?->format('d/m/Y') ?? '').' → '.($m->date_fin?->format('d/m/Y') ?? 'En cours')),
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->sortByDesc('mandat')
            ->values()
            ->all();

        $activites = [];
        $nbRealisees = 0;
        if (Schema::hasTable('activites')) {
            $rows = DB::table('activites')
                ->where('club_id', $clubModel->id)
                ->orderByDesc('date_debut')
                ->get(['id', 'titre', 'date_debut', 'statut_workflow']);

            $activites = $rows->map(fn ($a) => [
                'id' => $a->id,
                'titre' => $a->titre,
                'debut' => $a->date_debut,
                'statut' => $a->statut_workflow,
            ])->all();

            $nbRealisees = $rows->whereIn('statut_workflow', ['REALISEE', 'ARCHIVEE'])->count();
        }

        $monAdhesion = null;
        if ($user && $mandatId) {
            $etudiant = Etudiant::where('utilisateur_id', $user->id)
                ->orWhere('email', $user->email)
                ->first();
            if ($etudiant) {
                $adh = Adhesion::where('club_id', $clubModel->id)
                    ->where('etudiant_id', $etudiant->id)
                    ->where('mandat_id', $mandatId)
                    ->first();
                $monAdhesion = $adh?->statut;
            }
        }

        $parrain = $clubModel->marraineParrain;

        return [
            'id' => $clubModel->id,
            'club' => [
                'id' => $clubModel->id,
                'nom' => $clubModel->nom,
                'sigle' => $clubModel->sigle,
                'description' => $clubModel->description,
                'email_contact' => $clubModel->email_contact,
                'statut' => $clubModel->statut,
                'creation' => $clubModel->date_creation?->format('Y') ?? '—',
                'date_creation' => $clubModel->date_creation?->format('d/m/Y') ?? '—',
                'mandat' => $mandat?->libelle ?? '—',
                'parrain' => $parrain
                    ? ($parrain->type_encadrant === 'MARRAINE' ? 'Mme. ' : 'Pr. ').$parrain->prenom.' '.$parrain->nom.' ('.$parrain->departement.')'
                    : 'Non assigné',
                'membres_count' => count($membresActifs),
                'activites_realisees' => $nbRealisees,
                'bureau' => $bureauActuel,
                'membres' => $membresActifs,
                'historique_mandats' => $historiqueMandats,
                'activites' => $activites,
                'mon_adhesion' => $monAdhesion,
            ],
        ];
    }

    public function mesClubs(User $user): array
    {
        if (! $this->tablesDisponibles()) {
            return [
                'mandatCourant' => null,
                'myMemberships' => [],
                'pendingApplications' => [],
                'historiqueAdhesions' => [],
                'availableClubs' => [],
                'upcomingActivities' => [],
            ];
        }

        $mandat = $this->mandatCourant();
        $mandatId = $mandat?->id;

        $etudiant = Etudiant::where('utilisateur_id', $user->id)
            ->orWhere('email', $user->email)
            ->first();

        $toutesAdhesions = $etudiant
            ? Adhesion::with(['club.marraineParrain', 'mandat'])
                ->where('etudiant_id', $etudiant->id)
                ->orderByDesc('date_adhesion')
                ->get()
            : collect();

        $bureauxCourants = ($etudiant && $mandatId)
            ? MembreBureauClub::with('poste')
                ->where('etudiant_id', $etudiant->id)
                ->where('mandat_id', $mandatId)
                ->where('est_actif', true)
                ->get()
                ->keyBy('club_id')
            : collect();

        $effectifsClubs = $mandatId
            ? Adhesion::where('mandat_id', $mandatId)
                ->where('statut', Adhesion::STATUT_VALIDEE)
                ->selectRaw('club_id, COUNT(*) as total')
                ->groupBy('club_id')
                ->pluck('total', 'club_id')
            : collect();

        $myMemberships = $toutesAdhesions
            ->filter(fn (Adhesion $a) => $mandatId && (int) $a->mandat_id === (int) $mandatId && $a->statut === Adhesion::STATUT_VALIDEE)
            ->map(function (Adhesion $a) use ($bureauxCourants, $effectifsClubs) {
                $bureau = $bureauxCourants->get($a->club_id);
                $parrain = $a->club?->marraineParrain;

                return [
                    'id' => $a->id,
                    'clubId' => $a->club_id,
                    'name' => $a->club?->nom,
                    'sigle' => $a->club?->sigle,
                    'role' => $bureau ? 'Bureau - '.$bureau->poste?->libelle : 'Membre Actif',
                    'isBureau' => (bool) $bureau,
                    'since' => 'Adhésion validée le '.$a->date_adhesion?->format('d/m/Y'),
                    'membersCount' => (int) ($effectifsClubs->get($a->club_id) ?? 0),
                    'sponsor' => $parrain ? ($parrain->prenom.' '.$parrain->nom) : 'Non assigné',
                    'letter' => mb_strtoupper(mb_substr($a->club?->sigle ?? 'C', 0, 1)),
                ];
            })
            ->values()
            ->all();

        $pendingApplications = $toutesAdhesions
            ->filter(fn (Adhesion $a) => $mandatId && (int) $a->mandat_id === (int) $mandatId && $a->statut === Adhesion::STATUT_EN_ATTENTE)
            ->map(fn (Adhesion $a) => [
                'id' => $a->id,
                'clubId' => $a->club_id,
                'clubName' => $a->club?->nom,
                'sigle' => $a->club?->sigle,
                'dateDemande' => $a->date_adhesion?->format('d/m/Y'),
                'statut' => 'En attente de validation bureau',
            ])
            ->values()
            ->all();

        $historiqueAdhesions = $toutesAdhesions
            ->filter(fn (Adhesion $a) => ! ($mandatId && (int) $a->mandat_id === (int) $mandatId && in_array($a->statut, [Adhesion::STATUT_VALIDEE, Adhesion::STATUT_EN_ATTENTE], true)))
            ->map(fn (Adhesion $a) => [
                'id' => $a->id,
                'clubId' => $a->club_id,
                'clubName' => $a->club?->nom,
                'mandat' => $a->mandat?->libelle,
                'dateDemande' => $a->date_adhesion?->format('d/m/Y'),
                'statut' => $a->statut,
            ])
            ->values()
            ->all();

        $exclusClubIds = collect($myMemberships)->pluck('clubId')
            ->merge(collect($pendingApplications)->pluck('clubId'))
            ->all();

        $availableClubs = Club::with('marraineParrain')
            ->where('statut', Club::STATUT_ACTIF)
            ->whereNotIn('id', $exclusClubIds)
            ->orderBy('nom')
            ->get()
            ->map(fn (Club $c) => [
                'id' => $c->id,
                'name' => $c->nom,
                'sigle' => $c->sigle,
                'membersCount' => (int) ($effectifsClubs->get($c->id) ?? 0),
                'sponsor' => $c->marraineParrain ? ($c->marraineParrain->prenom.' '.$c->marraineParrain->nom) : 'Non assigné',
            ])
            ->values()
            ->all();

        $upcomingActivities = [];
        if (Schema::hasTable('activites') && count($myMemberships) > 0) {
            $clubIds = collect($myMemberships)->pluck('clubId')->all();
            $upcomingActivities = DB::table('activites')
                ->join('clubs', 'clubs.id', '=', 'activites.club_id')
                ->whereIn('activites.club_id', $clubIds)
                ->where('activites.date_debut', '>=', now()->subDay())
                ->orderBy('activites.date_debut')
                ->limit(6)
                ->get(['activites.id', 'activites.titre', 'activites.date_debut', 'activites.date_fin', 'activites.statut_workflow', 'clubs.nom as club_nom'])
                ->map(function ($a) {
                    $dt = \Illuminate\Support\Carbon::parse($a->date_debut);

                    return [
                        'id' => $a->id,
                        'month' => mb_strtoupper($dt->translatedFormat('M')),
                        'day' => $dt->format('d'),
                        'title' => $a->titre,
                        'club' => $a->club_nom,
                        'time' => $dt->format('H:i').' - '.\Illuminate\Support\Carbon::parse($a->date_fin)->format('H:i'),
                        'status' => $a->statut_workflow,
                    ];
                })
                ->all();
        }

        return [
            'mandatCourant' => $mandat?->libelle,
            'etudiantProfil' => $etudiant ? [
                'filiere' => $etudiant->filiere,
                'niveau' => $etudiant->niveau,
            ] : null,
            'myMemberships' => $myMemberships,
            'pendingApplications' => $pendingApplications,
            'historiqueAdhesions' => $historiqueAdhesions,
            'availableClubs' => $availableClubs,
            'upcomingActivities' => $upcomingActivities,
        ];
    }

    public function espaceMembresBureau(User $user, ?int $clubIdDemande = null): array
    {
        if (! $this->tablesDisponibles()) {
            return [
                'club' => null,
                'clubsDisponibles' => [],
                'mandatCourant' => null,
                'candidatures' => [],
                'membresActifs' => [],
                'membresInactifs' => [],
                'postes' => [],
                'etudiantsDisponibles' => [],
                'historiqueMandats' => [],
            ];
        }

        $mandat = $this->mandatCourant();
        $mandatId = $mandat?->id;

        $clubsDisponibles = $user->isAdmin()
            ? Club::orderBy('nom')->get(['id', 'nom', 'sigle'])
            : $this->perimetre->clubsDuBureau($user->id);

        $clubSelectionne = null;
        if ($user->isAdmin() && $clubIdDemande) {
            $clubSelectionne = Club::with('marraineParrain')->find($clubIdDemande);
        } else {
            $clubId = $user->isAdmin()
                ? $clubsDisponibles->first()?->id
                : $this->perimetre->clubDuBureau($user->id, $clubIdDemande)?->id;
            $clubSelectionne = $clubId ? Club::with('marraineParrain')->find($clubId) : null;
        }

        if (! $clubSelectionne) {
            return [
                'club' => null,
                'clubsDisponibles' => $clubsDisponibles->map(fn ($c) => ['id' => $c->id, 'nom' => $c->nom, 'sigle' => $c->sigle])->all(),
                'mandatCourant' => $mandat?->libelle,
                'candidatures' => [],
                'membresActifs' => [],
                'membresInactifs' => [],
                'postes' => [],
                'etudiantsDisponibles' => [],
                'historiqueMandats' => [],
            ];
        }

        $adhesionsCourantes = $mandatId
            ? Adhesion::with('etudiant')
                ->where('club_id', $clubSelectionne->id)
                ->where('mandat_id', $mandatId)
                ->orderByDesc('date_adhesion')
                ->get()
            : collect();

        $bureauxClub = MembreBureauClub::with(['etudiant', 'poste', 'mandat'])
            ->where('club_id', $clubSelectionne->id)
            ->get();

        $postesCourantsParEtudiant = $bureauxClub
            ->filter(fn (MembreBureauClub $m) => $mandatId && (int) $m->mandat_id === (int) $mandatId && $m->est_actif)
            ->keyBy('etudiant_id');

        $candidatures = $adhesionsCourantes
            ->where('statut', Adhesion::STATUT_EN_ATTENTE)
            ->map(fn (Adhesion $a) => [
                'id' => $a->id,
                'etudiant_id' => $a->etudiant_id,
                'nom' => trim(($a->etudiant?->prenom ?? '').' '.($a->etudiant?->nom ?? '')),
                'email' => $a->etudiant?->email,
                'filiere' => trim(($a->etudiant?->filiere ?? '').' • '.($a->etudiant?->niveau ?? ''), ' •'),
                'date' => $a->date_adhesion?->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $membresActifs = $adhesionsCourantes
            ->where('statut', Adhesion::STATUT_VALIDEE)
            ->map(function (Adhesion $a) use ($postesCourantsParEtudiant) {
                $mb = $postesCourantsParEtudiant->get($a->etudiant_id);

                return [
                    'id' => $a->id,
                    'etudiant_id' => $a->etudiant_id,
                    'nom' => trim(($a->etudiant?->prenom ?? '').' '.($a->etudiant?->nom ?? '')),
                    'email' => $a->etudiant?->email,
                    'filiere' => trim(($a->etudiant?->filiere ?? '').' • '.($a->etudiant?->niveau ?? ''), ' •'),
                    'poste_id' => $mb?->poste_id,
                    'poste_code' => $mb?->poste?->code,
                    'poste' => $mb?->poste?->libelle ?? 'Membre',
                    'niveau_hierarchique' => $mb?->poste?->niveau_hierarchique ?? 99,
                    'date_adhesion' => $a->date_adhesion?->format('d/m/Y'),
                ];
            })
            ->sortBy('niveau_hierarchique')
            ->values()
            ->all();

        $membresInactifs = $adhesionsCourantes
            ->whereIn('statut', [Adhesion::STATUT_EXPIREE, Adhesion::STATUT_REFUSEE])
            ->map(fn (Adhesion $a) => [
                'id' => $a->id,
                'etudiant_id' => $a->etudiant_id,
                'nom' => trim(($a->etudiant?->prenom ?? '').' '.($a->etudiant?->nom ?? '')),
                'filiere' => trim(($a->etudiant?->filiere ?? '').' • '.($a->etudiant?->niveau ?? ''), ' •'),
                'statut' => $a->statut,
                'dateSortie' => $a->updated_at?->format('d/m/Y') ?? $a->date_adhesion?->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $historiqueMandats = $bureauxClub
            ->groupBy('mandat_id')
            ->map(function ($items) {
                $mObj = $items->first()?->mandat;

                return [
                    'mandat_id' => $mObj?->id,
                    'mandat' => $mObj?->libelle ?? 'Mandat',
                    'est_courant' => (bool) ($mObj?->est_courant ?? false),
                    'membres' => $items
                        ->sortBy(fn ($m) => $m->poste?->niveau_hierarchique ?? 99)
                        ->map(fn (MembreBureauClub $m) => [
                            'id' => $m->id,
                            'nom' => trim(($m->etudiant?->prenom ?? '').' '.($m->etudiant?->nom ?? '')),
                            'poste' => $m->poste?->libelle ?? 'Membre',
                            'filiere' => $m->etudiant?->filiere,
                            'est_actif' => (bool) $m->est_actif,
                            'date_debut' => $m->date_debut?->format('d/m/Y'),
                            'date_fin' => $m->date_fin?->format('d/m/Y') ?? 'En cours',
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->sortByDesc('mandat')
            ->values()
            ->all();

        $postes = Poste::whereIn('portee', [Poste::PORTEE_CLUB, Poste::PORTEE_COMMUN])
            ->orderBy('niveau_hierarchique')
            ->get(['id', 'code', 'libelle'])
            ->toArray();

        $dejaMembresIds = $adhesionsCourantes
            ->whereIn('statut', [Adhesion::STATUT_VALIDEE, Adhesion::STATUT_EN_ATTENTE])
            ->pluck('etudiant_id')
            ->all();

        $etudiantsDisponibles = Etudiant::whereNotIn('id', $dejaMembresIds)
            ->orderBy('nom')
            ->get()
            ->map(fn (Etudiant $e) => [
                'id' => $e->id,
                'nom' => "{$e->prenom} {$e->nom} ({$e->filiere})",
            ])
            ->values()
            ->all();

        return [
            'club' => [
                'id' => $clubSelectionne->id,
                'nom' => $clubSelectionne->nom,
                'sigle' => $clubSelectionne->sigle,
                'description' => $clubSelectionne->description,
                'email_contact' => $clubSelectionne->email_contact,
                'statut' => $clubSelectionne->statut,
                'parrain' => $clubSelectionne->marraineParrain
                    ? $clubSelectionne->marraineParrain->prenom.' '.$clubSelectionne->marraineParrain->nom
                    : null,
            ],
            'clubsDisponibles' => $clubsDisponibles->map(fn ($c) => ['id' => $c->id, 'nom' => $c->nom, 'sigle' => $c->sigle])->all(),
            'mandatCourant' => $mandat?->libelle,
            'candidatures' => $candidatures,
            'membresActifs' => $membresActifs,
            'membresInactifs' => $membresInactifs,
            'postes' => $postes,
            'etudiantsDisponibles' => $etudiantsDisponibles,
            'historiqueMandats' => $historiqueMandats,
        ];
    }

    public function bureauAde(): array
    {
        if (! $this->tablesDisponibles() || ! Schema::hasTable('membres_ade')) {
            return [
                'mandatCourant' => null,
                'membresAde' => [],
                'historiqueMandats' => [],
                'postes' => [],
                'etudiantsDisponibles' => [],
            ];
        }

        $mandat = $this->mandatCourant();
        $mandatId = $mandat?->id;

        $tous = MembreAde::with(['etudiant', 'poste', 'mandat'])->get();

        $membresActifs = $tous
            ->filter(fn (MembreAde $m) => $mandatId && (int) $m->mandat_id === (int) $mandatId && $m->est_actif)
            ->sortBy(fn (MembreAde $m) => $m->poste?->niveau_hierarchique ?? 99)
            ->map(fn (MembreAde $m) => [
                'id' => $m->id,
                'etudiant_id' => $m->etudiant_id,
                'nom' => trim(($m->etudiant?->prenom ?? '').' '.($m->etudiant?->nom ?? '')),
                'email' => $m->etudiant?->email,
                'poste' => $m->poste?->libelle ?? 'Membre',
                'poste_id' => $m->poste_id,
                'filiere' => trim(($m->etudiant?->filiere ?? '').' • '.($m->etudiant?->niveau ?? ''), ' •'),
                'date_debut' => $m->date_debut?->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $historiqueMandats = $tous
            ->groupBy('mandat_id')
            ->map(function ($items) {
                $mObj = $items->first()?->mandat;

                return [
                    'mandat' => $mObj?->libelle ?? 'Mandat',
                    'est_courant' => (bool) ($mObj?->est_courant ?? false),
                    'membres' => $items
                        ->sortBy(fn ($m) => $m->poste?->niveau_hierarchique ?? 99)
                        ->map(fn (MembreAde $m) => [
                            'id' => $m->id,
                            'nom' => trim(($m->etudiant?->prenom ?? '').' '.($m->etudiant?->nom ?? '')),
                            'poste' => $m->poste?->libelle ?? 'Membre',
                            'filiere' => $m->etudiant?->filiere,
                            'est_actif' => (bool) $m->est_actif,
                            'periode' => trim(($m->date_debut?->format('d/m/Y') ?? '').' → '.($m->date_fin?->format('d/m/Y') ?? 'En cours')),
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->sortByDesc('mandat')
            ->values()
            ->all();

        $postes = Poste::whereIn('portee', [Poste::PORTEE_ADE, Poste::PORTEE_COMMUN])
            ->orderBy('niveau_hierarchique')
            ->get(['id', 'code', 'libelle'])
            ->toArray();

        $etudiantsDisponibles = Etudiant::orderBy('nom')
            ->get()
            ->map(fn (Etudiant $e) => [
                'id' => $e->id,
                'nom' => "{$e->prenom} {$e->nom} ({$e->filiere})",
            ])
            ->values()
            ->all();

        return [
            'mandatCourant' => $mandat?->libelle,
            'membresAde' => $membresActifs,
            'historiqueMandats' => $historiqueMandats,
            'postes' => $postes,
            'etudiantsDisponibles' => $etudiantsDisponibles,
        ];
    }

    public function controleAdministration(): array
    {
        if (! $this->tablesDisponibles()) {
            return [
                'clubs' => [],
                'parrains' => [],
                'mandats' => [],
                'postes' => [],
                'mandatCourant' => null,
            ];
        }

        $mandat = $this->mandatCourant();
        $mandatId = $mandat?->id;

        $adherentsParClub = $mandatId
            ? Adhesion::where('mandat_id', $mandatId)
                ->where('statut', Adhesion::STATUT_VALIDEE)
                ->selectRaw('club_id, COUNT(*) as total')
                ->groupBy('club_id')
                ->pluck('total', 'club_id')
            : collect();

        $presidentsParClub = $mandatId
            ? MembreBureauClub::with(['etudiant', 'poste'])
                ->where('mandat_id', $mandatId)
                ->where('est_actif', true)
                ->get()
                ->sortBy(fn ($m) => $m->poste?->niveau_hierarchique ?? 99)
                ->groupBy('club_id')
                ->map(fn ($items) => $items->first())
            : collect();

        $clubs = Club::with('marraineParrain')
            ->orderBy('nom')
            ->get()
            ->map(function (Club $c) use ($adherentsParClub, $presidentsParClub) {
                $leader = $presidentsParClub->get($c->id);
                $parrain = $c->marraineParrain;

                return [
                    'id' => $c->id,
                    'nom' => $c->nom,
                    'sigle' => $c->sigle,
                    'description' => $c->description,
                    'email_contact' => $c->email_contact,
                    'date_creation' => $c->date_creation?->format('Y-m-d'),
                    'marraine_parrain_id' => $c->marraine_parrain_id,
                    'parrain' => $parrain ? ($parrain->prenom.' '.$parrain->nom) : 'Non assigné',
                    'president' => $leader?->etudiant ? ($leader->etudiant->prenom.' '.$leader->etudiant->nom) : 'À désigner',
                    'membres' => (int) ($adherentsParClub->get($c->id) ?? 0),
                    'statut' => $c->statut,
                ];
            })
            ->values()
            ->all();

        $parrains = MarraineParrain::orderBy('nom')
            ->get()
            ->map(fn (MarraineParrain $p) => [
                'id' => $p->id,
                'nom_complet' => "{$p->prenom} {$p->nom}",
                'nom' => $p->nom,
                'prenom' => $p->prenom,
                'email' => $p->email,
                'telephone' => $p->telephone,
                'departement' => $p->departement,
                'grade' => $p->grade,
                'type_encadrant' => $p->type_encadrant,
            ])
            ->values()
            ->all();

        $mandats = Mandat::orderByDesc('date_debut')
            ->get()
            ->map(fn (Mandat $m) => [
                'id' => $m->id,
                'libelle' => $m->libelle,
                'date_debut' => $m->date_debut?->format('Y-m-d'),
                'date_fin' => $m->date_fin?->format('Y-m-d'),
                'est_courant' => (bool) $m->est_courant,
                'nb_adhesions' => $m->adhesions()->count(),
                'nb_membres_bureau' => $m->membresBureauClub()->count(),
            ])
            ->values()
            ->all();

        $postes = Poste::orderBy('niveau_hierarchique')
            ->get(['id', 'code', 'libelle', 'niveau_hierarchique', 'portee'])
            ->toArray();

        return [
            'clubs' => $clubs,
            'parrains' => $parrains,
            'mandats' => $mandats,
            'postes' => $postes,
            'mandatCourant' => $mandat?->libelle,
        ];
    }
}
