<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class PasswordController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ]);

        $user = $request->user();
        $user->update([
            'mot_de_passe' => Hash::make($validated['password']),
        ]);

        AuditLogger::log(
            action: 'MOT_DE_PASSE_MODIFIE',
            tableCible: 'utilisateurs',
            enregistrementId: $user->id,
            details: 'Modification du mot de passe depuis le profil.',
            utilisateurId: $user->id,
            request: $request
        );

        return back()->with('success', 'Mot de passe mis à jour avec succès.');
    }
}
