<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Club;
use App\Models\Mandat;
use App\Models\MembreBureauClub;
use App\Models\Notification;
use App\Models\Poste;
use App\Models\Role;
use App\Models\User;
use App\Services\Activites\RegleMetierException;
use App\Services\Clubs\ServiceMembres;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    public function __construct(private readonly ServiceMembres $membres) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $roleId = $request->query('role_id');
        $statut = $request->query('statut');

        $query = User::with('role')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('nom', 'like', "%{$search}%")
                        ->orWhere('prenom', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($roleId, fn ($q) => $q->where('role_id', (int) $roleId))
            ->when($statut === 'actif', fn ($q) => $q->where('est_actif', true))
            ->when($statut === 'inactif', fn ($q) => $q->where('est_actif', false))
            ->orderBy('id');

        $mandat = Mandat::where('est_courant', true)->orderByDesc('date_debut')->first(['id', 'libelle']);
        $bureauxCourants = $mandat
            ? MembreBureauClub::with(['club', 'etudiant', 'poste'])->where('mandat_id', $mandat->id)->where('est_actif', true)->get()
            : collect();
        $affectationsParCompte = $bureauxCourants->groupBy('etudiant.utilisateur_id');
        $presidents = $bureauxCourants->filter(fn (MembreBureauClub $membre) => $membre->poste?->code === Poste::PRESIDENT)
            ->keyBy('club_id')->map(fn (MembreBureauClub $membre) => [
                'id' => $membre->id,
                'utilisateur_id' => $membre->etudiant?->utilisateur_id,
                'nom' => trim($membre->etudiant?->prenom.' '.$membre->etudiant?->nom),
            ]);

        $users = $query->get()->map(fn (User $u) => [
            'id' => $u->id,
            'nom' => $u->nom,
            'prenom' => $u->prenom,
            'name' => $u->name,
            'email' => $u->email,
            'telephone' => $u->telephone,
            'est_actif' => (bool) $u->est_actif,
            'derniere_connexion' => $u->derniere_connexion?->format('d/m/Y H:i'),
            'role_id' => $u->role_id,
            'bureaux' => $affectationsParCompte->get($u->id, collect())->map(fn (MembreBureauClub $membre) => [
                'club_id' => $membre->club_id,
                'club' => $membre->club?->sigle,
                'poste_id' => $membre->poste_id,
                'poste' => $membre->poste?->libelle,
            ]),
            'role' => $u->role ? [
                'id' => $u->role->id,
                'code' => $u->role->code,
                'libelle' => $u->role->libelle,
            ] : null,
        ]);

        $roles = Role::orderBy('id')->get(['id', 'code', 'libelle']);

        $kpis = [
            'total' => User::count(),
            'actifs' => User::where('est_actif', true)->count(),
            'inactifs' => User::where('est_actif', false)->count(),
            'roles_count' => Role::count(),
        ];

        return Inertia::render('Admin/Utilisateurs', [
            'users' => $users,
            'roles' => $roles,
            'bureau' => [
                'mandat' => $mandat,
                'clubs' => Club::where('statut', Club::STATUT_ACTIF)->orderBy('nom')->get(['id', 'nom', 'sigle']),
                'postes' => Poste::whereIn('portee', [Poste::PORTEE_CLUB, Poste::PORTEE_COMMUN])
                    ->orderBy('niveau_hierarchique')->get(['id', 'code', 'libelle']),
                'presidents' => $presidents,
            ],
            'kpis' => $kpis,
            'filters' => [
                'q' => $search,
                'role_id' => $roleId ? (string) $roleId : '',
                'statut' => (string) ($statut ?? ''),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:80'],
            'prenom' => ['required', 'string', 'max:80'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:150', 'unique:utilisateurs,email'],
            'telephone' => ['nullable', 'string', 'max:25'],
            'role_id' => ['required', 'integer', 'exists:roles,id'],
            'password' => ['required', Password::defaults()],
            'est_actif' => ['boolean'],
            ...$this->reglesAffectation($request),
        ]);

        $payload = [
            'nom' => $validated['nom'],
            'prenom' => $validated['prenom'],
            'email' => $validated['email'],
            'telephone' => $validated['telephone'] ?? null,
            'role_id' => $validated['role_id'],
            'mot_de_passe' => Hash::make($validated['password']),
            'est_actif' => $validated['est_actif'] ?? true,
            'email_verified_at' => now(),
        ];

        $user = DB::transaction(function () use ($payload, $validated, $request) {
            $user = User::create($payload);
            $this->affecterBureau($request->user(), $user, $validated);

            return $user;
        }, 3);

        $user->load('role');

        Notification::create([
            'utilisateur_id' => $user->id,
            'titre' => 'Compte créé par l\'administrateur',
            'message' => 'Votre compte a été créé avec le rôle '.($user->role?->libelle ?? '').'.',
            'type_notification' => 'INFO',
            'est_lu' => false,
        ]);

        AuditLogger::log(
            action: 'UTILISATEUR_CREE',
            tableCible: 'utilisateurs',
            enregistrementId: $user->id,
            details: "Création du compte {$user->email} (rôle {$user->role?->code})",
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with('success', "Le compte de {$user->name} a été créé.");
    }

    public function update(Request $request, User $utilisateur): RedirectResponse
    {
        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:80'],
            'prenom' => ['required', 'string', 'max:80'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:150',
                Rule::unique('utilisateurs', 'email')->ignore($utilisateur->id),
            ],
            'telephone' => ['nullable', 'string', 'max:25'],
            'role_id' => ['required', 'integer', 'exists:roles,id'],
            'est_actif' => ['required', 'boolean'],
            'password' => ['nullable', Password::defaults()],
            ...$this->reglesAffectation($request),
        ]);

        $newRole = Role::findOrFail($validated['role_id']);

        if ($request->user()->id === $utilisateur->id && ! $validated['est_actif']) {
            return back()->with('error', 'Vous ne pouvez pas désactiver votre propre compte administrateur.');
        }

        if ($utilisateur->isAdmin() && ($newRole->code !== Role::ADMIN || ! $validated['est_actif'])) {
            if ($this->activeAdminsCountExcluding($utilisateur->id) === 0) {
                return back()->with('error', 'Impossible de retirer ou désactiver le dernier administrateur actif.');
            }
        }

        $oldRoleCode = $utilisateur->role_code;

        $payload = [
            'nom' => $validated['nom'],
            'prenom' => $validated['prenom'],
            'email' => $validated['email'],
            'telephone' => $validated['telephone'] ?? null,
            'role_id' => $validated['role_id'],
            'est_actif' => $validated['est_actif'],
        ];

        if (! empty($validated['password'])) {
            $payload['mot_de_passe'] = Hash::make($validated['password']);
        }

        DB::transaction(function () use ($utilisateur, $payload, $validated, $request, $oldRoleCode, $newRole) {
            $compte = User::lockForUpdate()->findOrFail($utilisateur->id);
            $this->affecterBureau($request->user(), $compte, $validated);
            $compte->fill($payload);
            if ($compte->isDirty('email')) {
                $compte->email_verified_at = null;
                AuditLogger::log('EMAIL_COMPTE_MODIFIE', 'utilisateurs', $compte->id,
                    'Adresse du compte modifiée de '.$compte->getOriginal('email').' à '.$compte->email, $request->user()->id);
            }
            $compte->save();

            if ($oldRoleCode === Role::BUREAU_CLUB && $newRole->code !== Role::BUREAU_CLUB) {
                $this->membres->cloturerBureauxCourants($compte);
            }
        }, 3);

        AuditLogger::log(
            action: 'UTILISATEUR_MODIFIE',
            tableCible: 'utilisateurs',
            enregistrementId: $utilisateur->id,
            details: "Modification de {$utilisateur->email} (rôle: {$oldRoleCode} -> {$newRole->code}, actif: ".($validated['est_actif'] ? 'oui' : 'non').')',
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with('success', "Le compte de {$utilisateur->name} a été mis à jour.");
    }

    public function toggleStatus(Request $request, User $utilisateur): RedirectResponse
    {
        if ($request->user()->id === $utilisateur->id) {
            return back()->with('error', 'Vous ne pouvez pas désactiver votre propre compte.');
        }

        $nextStatus = ! $utilisateur->est_actif;

        if ($utilisateur->isAdmin() && ! $nextStatus && $this->activeAdminsCountExcluding($utilisateur->id) === 0) {
            return back()->with('error', 'Impossible de désactiver le dernier administrateur actif.');
        }

        $utilisateur->update(['est_actif' => $nextStatus]);

        AuditLogger::log(
            action: $nextStatus ? 'UTILISATEUR_ACTIVE' : 'UTILISATEUR_DESACTIVE',
            tableCible: 'utilisateurs',
            enregistrementId: $utilisateur->id,
            details: ($nextStatus ? 'Activation' : 'Désactivation')." du compte {$utilisateur->email}",
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with(
            'success',
            $nextStatus ? "Le compte de {$utilisateur->name} a été activé." : "Le compte de {$utilisateur->name} a été désactivé."
        );
    }

    public function destroy(Request $request, User $utilisateur): RedirectResponse
    {
        if ($request->user()->id === $utilisateur->id) {
            return back()->with('error', 'Vous ne pouvez pas supprimer votre propre compte depuis l\'administration.');
        }

        if ($utilisateur->isAdmin() && $this->activeAdminsCountExcluding($utilisateur->id) === 0) {
            return back()->with('error', 'Impossible de supprimer le dernier administrateur actif.');
        }

        $email = $utilisateur->email;
        $id = $utilisateur->id;
        $utilisateur->delete();

        AuditLogger::log(
            action: 'UTILISATEUR_SUPPRIME',
            tableCible: 'utilisateurs',
            enregistrementId: $id,
            details: "Suppression du compte {$email}",
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with('success', "Le compte {$email} a été supprimé.");
    }

    private function activeAdminsCountExcluding(int $userId): int
    {
        return User::where('est_actif', true)
            ->where('id', '!=', $userId)
            ->whereHas('role', fn ($q) => $q->where('code', Role::ADMIN))
            ->count();
    }

    private function reglesAffectation(Request $request): array
    {
        $bureau = Role::where('id', (int) $request->input('role_id'))->where('code', Role::BUREAU_CLUB)->exists();
        $selection = [Rule::excludeIf(! $bureau), 'required', 'integer'];

        return [
            'club_id' => [...$selection, 'exists:clubs,id'],
            'poste_id' => [...$selection, 'exists:postes,id'],
            'mandat_id' => [...$selection, 'exists:mandats,id'],
            'presidence_a_remplacer' => [Rule::excludeIf(! $bureau), 'nullable', 'integer'],
        ];
    }

    private function affecterBureau(User $acteur, User $compte, array $validated): void
    {
        if (! isset($validated['club_id'])) {
            return;
        }

        try {
            $membre = $this->membres->affecterCompteAuBureau(
                $acteur,
                $compte,
                (int) $validated['club_id'],
                (int) $validated['poste_id'],
                (int) $validated['mandat_id'],
                isset($validated['presidence_a_remplacer']) ? (int) $validated['presidence_a_remplacer'] : null,
            );
        } catch (RegleMetierException $e) {
            throw ValidationException::withMessages(['club_id' => $e->getMessage()]);
        }

        AuditLogger::log('BUREAU_POSTE_MODIFIE', 'membres_bureau_club', $membre->id,
            "Compte #{$compte->id}, club #{$membre->club_id}, poste #{$membre->poste_id}, mandat #{$membre->mandat_id}", $acteur->id);
    }
}
