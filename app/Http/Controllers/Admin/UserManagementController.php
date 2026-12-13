<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Role;
use App\Models\User;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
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
        ]);

        $user = User::create([
            'nom' => $validated['nom'],
            'prenom' => $validated['prenom'],
            'email' => $validated['email'],
            'telephone' => $validated['telephone'] ?? null,
            'role_id' => $validated['role_id'],
            'mot_de_passe' => Hash::make($validated['password']),
            'est_actif' => $validated['est_actif'] ?? true,
            'email_verified_at' => now(),
        ]);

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

        $utilisateur->update($payload);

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
}
