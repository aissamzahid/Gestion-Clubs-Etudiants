<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Activite;
use Illuminate\Http\Request;

/**
 * Contrôle d'accès du module.
 *
 * POINT D'INTÉGRATION avec le module de Abdessamad (rôles et permissions) :
 *  - le rôle est lu dans  $user->role  (ADMIN, RVE, PRESIDENT, MEMBRE, ADMINISTRATION, PARRAIN)
 *  - le club du président est lu dans  $user->club_id
 * Si l'équipe stocke ces informations autrement (table roles, bureau du club...),
 * il suffit d'adapter roleDe() et clubDe() ci-dessous.
 */
trait ControleAcces
{
    protected function roleDe(Request $request): ?string
    {
        return $request->user()?->role;
    }

    protected function clubDe(Request $request): ?int
    {
        $clubId = $request->user()?->club_id;

        return $clubId === null ? null : (int) $clubId;
    }

    /** L'ADMIN a toujours accès */
    protected function exigerRole(Request $request, string ...$roles): void
    {
        $role = $this->roleDe($request);

        if ($role !== 'ADMIN' && ! in_array($role, $roles, true)) {
            abort(403, 'Action non autorisee pour votre profil');
        }
    }

    /** Le président ne gère que les activités de son propre club */
    protected function exigerProprietaire(Request $request, Activite $activite): void
    {
        $this->exigerRole($request, 'PRESIDENT');

        if ($this->roleDe($request) === 'PRESIDENT' && $this->clubDe($request) !== (int) $activite->club_id) {
            abort(403, 'Cette activite appartient a un autre club');
        }
    }
}
