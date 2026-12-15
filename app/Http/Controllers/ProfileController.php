<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\JournalAudit;
use App\Models\User;
use App\Support\AuditLogger;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $user->loadMissing('role.permissions');

        $recentLogs = JournalAudit::where('utilisateur_id', $user->id)
            ->latest('created_at')
            ->limit(10)
            ->get(['id', 'action', 'table_cible', 'details', 'adresse_ip', 'created_at']);

        return Inertia::render('Profile/Edit', [
            'canEditOwnEmail' => $user->canEditOwnEmail(),
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => session('status'),
            'roleDetails' => $user->role ? [
                'code' => $user->role->code,
                'libelle' => $user->role->libelle,
                'description' => $user->role->description,
                'permissions' => $user->role->permissions->map(fn ($p) => [
                    'code' => $p->code,
                    'module' => $p->module,
                    'description' => $p->description,
                ])->values(),
            ] : null,
            'recentLogs' => $recentLogs,
        ]);
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $nom = $validated['nom'] ?? null;
        $prenom = $validated['prenom'] ?? null;

        if (($nom === null || $prenom === null) && ! empty($validated['name'])) {
            $parts = preg_split('/\s+/', trim((string) $validated['name']), 2);
            $prenom ??= $parts[0];
            $nom ??= $parts[1] ?? $parts[0];
        }

        DB::transaction(function () use ($request, $validated, $nom, $prenom) {
            $user = User::lockForUpdate()->findOrFail($request->user()->id);
            $user->fill([
                'nom' => $nom ?? $user->nom,
                'prenom' => $prenom ?? $user->prenom,
                'email' => $validated['email'] ?? $user->email,
                'telephone' => array_key_exists('telephone', $validated) ? $validated['telephone'] : $user->telephone,
                'photo_url' => array_key_exists('photo_url', $validated) ? $validated['photo_url'] : $user->photo_url,
            ]);

            if ($user->isDirty('email')) {
                if (! $user->canEditOwnEmail()) {
                    throw ValidationException::withMessages(['email' => 'Seul l’administrateur système peut modifier l’adresse de ce compte.']);
                }

                $user->email_verified_at = null;
            }

            $user->save();

            AuditLogger::log(
                action: 'PROFIL_MODIFIE',
                tableCible: 'utilisateurs',
                enregistrementId: $user->id,
                details: "Mise à jour du profil ({$user->email})",
                utilisateurId: $user->id,
                request: $request
            );
        });

        return Redirect::route('profile.edit')->with('success', 'Profil mis à jour avec succès.');
    }

    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        AuditLogger::log(
            action: 'COMPTE_SUPPRIME',
            tableCible: 'utilisateurs',
            enregistrementId: $user->id,
            details: "Suppression du compte {$user->email}",
            utilisateurId: $user->id,
            request: $request
        );

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
