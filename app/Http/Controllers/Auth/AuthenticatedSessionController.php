<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(): Response
    {
        $demoAccounts = [];

        if (app()->environment(['local', 'development'])) {
            $demoAccounts = User::with('role')
                ->where('est_actif', true)
                ->where('email', 'like', '%@enset-media.ac.ma')
                ->orderBy('role_id')
                ->get()
                ->map(fn (User $u) => [
                    'name' => $u->name,
                    'email' => $u->email,
                    'role_code' => $u->role?->code,
                    'role_libelle' => $u->role?->libelle,
                ])
                ->values()
                ->all();
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            'demoAccounts' => $demoAccounts,
        ]);
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }

    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user) {
            AuditLogger::log(
                action: 'DECONNEXION',
                tableCible: 'utilisateurs',
                enregistrementId: $user->id,
                details: "Déconnexion de {$user->email}",
                utilisateurId: $user->id,
                request: $request
            );
        }

        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
