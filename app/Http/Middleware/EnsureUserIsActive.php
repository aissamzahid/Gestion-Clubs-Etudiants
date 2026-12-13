<?php

namespace App\Http\Middleware;

use App\Support\AuditLogger;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->isActive()) {
            AuditLogger::log(
                action: 'SESSION_REVOQUEE_COMPTE_INACTIF',
                tableCible: 'utilisateurs',
                enregistrementId: $user->id,
                details: 'Session fermée automatiquement car le compte est désactivé.',
                utilisateurId: $user->id,
                request: $request
            );

            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Votre compte est désactivé. Veuillez contacter l\'administrateur.',
                ], 403);
            }

            return redirect()->route('login')->withErrors([
                'email' => 'Votre compte est désactivé. Veuillez contacter l\'administrateur.',
            ]);
        }

        return $next($request);
    }
}
