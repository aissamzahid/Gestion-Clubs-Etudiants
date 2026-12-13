<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Role;
use App\Models\User;
use App\Support\AuditLogger;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nom' => 'required_without:name|nullable|string|max:80',
            'prenom' => 'required_without:name|nullable|string|max:80',
            'name' => 'required_without_all:nom,prenom|nullable|string|max:255',
            'telephone' => 'nullable|string|max:25',
            'email' => 'required|string|lowercase|email|max:150|unique:utilisateurs,email',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $prenom = trim((string) ($validated['prenom'] ?? ''));
        $nom = trim((string) ($validated['nom'] ?? ''));

        if ($prenom === '' && $nom === '' && ! empty($validated['name'])) {
            $parts = preg_split('/\s+/', trim((string) $validated['name']), 2);
            $prenom = $parts[0];
            $nom = $parts[1] ?? $parts[0];
        }

        $roleEtudiant = Role::firstOrCreate(
            ['code' => Role::ETUDIANT],
            [
                'libelle' => 'Étudiant / Adhérent',
                'description' => 'Consultation du calendrier, des clubs et adhésion',
            ]
        );

        $user = User::create([
            'role_id' => $roleEtudiant->id,
            'nom' => $nom,
            'prenom' => $prenom,
            'email' => $validated['email'],
            'mot_de_passe' => Hash::make($validated['password']),
            'telephone' => $validated['telephone'] ?? null,
            'est_actif' => true,
            'derniere_connexion' => now(),
        ]);

        Notification::create([
            'utilisateur_id' => $user->id,
            'titre' => 'Compte créé avec succès',
            'message' => 'Bienvenue sur la plateforme parauniversitaire de l\'ENSET Mohammedia.',
            'type_notification' => 'INFO',
            'est_lu' => false,
        ]);

        AuditLogger::log(
            action: 'INSCRIPTION',
            tableCible: 'utilisateurs',
            enregistrementId: $user->id,
            details: "Nouveau compte étudiant inscrit : {$user->email}",
            utilisateurId: $user->id,
            request: $request
        );

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('dashboard', absolute: false));
    }
}
