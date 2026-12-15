<?php

namespace App\Http\Middleware;

use App\Models\Role;
use App\Services\Activites\Perimetre;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $sharedUser = null;
        $notifications = [];
        $unreadCount = 0;

        if ($user) {
            $user->loadMissing('role.permissions');

            $sharedUser = [
                'id' => $user->id,
                'nom' => $user->nom,
                'prenom' => $user->prenom,
                'name' => $user->name,
                'email' => $user->email,
                'telephone' => $user->telephone,
                'photo_url' => $user->photo_url,
                'est_actif' => (bool) $user->est_actif,
                'derniere_connexion' => $user->derniere_connexion?->toIso8601String(),
                'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                'role' => $user->role ? [
                    'id' => $user->role->id,
                    'code' => $user->role->code,
                    'libelle' => $user->role->libelle,
                ] : null,
                'permissions' => $user->permissionCodes(),
            ];

            $notifications = $user->notificationsPortail()
                ->latest('created_at')
                ->limit(8)
                ->get(['id', 'titre', 'message', 'type_notification', 'est_lu', 'created_at'])
                ->toArray();

            $unreadCount = $user->notificationsPortail()
                ->where('est_lu', false)
                ->count();
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $sharedUser,
            ],
            'bureauClubs' => function () use ($user, $request) {
                if (! $user?->hasRole(Role::BUREAU_CLUB)) {
                    return null;
                }

                $clubs = app(Perimetre::class)->clubsDuBureau($user->id);
                $clubActif = $clubs->firstWhere('id', $request->session()->get('club_bureau_actif')) ?? $clubs->first();

                return ['clubs' => $clubs, 'actif' => $clubActif?->id];
            },
            'notifications' => [
                'unread_count' => $unreadCount,
                'items' => $notifications,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }
}
