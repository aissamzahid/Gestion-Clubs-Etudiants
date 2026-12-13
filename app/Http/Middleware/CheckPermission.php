<?php

namespace App\Http\Middleware;

use App\Support\AuditLogger;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    /**
     * Vérifie que l'utilisateur dispose d'au moins une des permissions requises.
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401, 'Authentification requise.');
        }

        if (! $user->hasAnyPermission(...$permissions)) {
            AuditLogger::log(
                action: 'ACCES_REFUSE_PERMISSION',
                tableCible: 'permissions',
                details: sprintf(
                    'Permission(s) manquante(s) [%s] sur %s pour le rôle %s',
                    implode(', ', $permissions),
                    $request->path(),
                    $user->role_code ?? 'AUCUN'
                ),
                utilisateurId: $user->id,
                request: $request
            );

            abort(403, 'Accès refusé : permission insuffisante.');
        }

        return $next($request);
    }
}
