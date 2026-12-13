<?php

namespace App\Http\Middleware;

use App\Support\AuditLogger;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Vérifie que l'utilisateur possède l'un des rôles autorisés (ou ADMIN).
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401, 'Authentification requise.');
        }

        if (! $user->isAdmin() && ! $user->hasRole(...$roles)) {
            AuditLogger::log(
                action: 'ACCES_REFUSE_ROLE',
                tableCible: 'routes',
                details: sprintf(
                    'Tentative d\'accès à %s avec le rôle %s (requis: %s)',
                    $request->path(),
                    $user->role_code ?? 'AUCUN',
                    implode(', ', $roles)
                ),
                utilisateurId: $user->id,
                request: $request
            );

            abort(403, 'Accès refusé : votre rôle ne permet pas d\'accéder à cette ressource.');
        }

        return $next($request);
    }
}
