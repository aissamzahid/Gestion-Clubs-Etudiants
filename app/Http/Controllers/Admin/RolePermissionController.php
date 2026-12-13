<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RolePermissionController extends Controller
{
    public function index(): Response
    {
        $roles = Role::with('permissions:id,code')
            ->withCount('utilisateurs')
            ->orderBy('id')
            ->get()
            ->map(fn (Role $r) => [
                'id' => $r->id,
                'code' => $r->code,
                'libelle' => $r->libelle,
                'description' => $r->description,
                'utilisateurs_count' => $r->utilisateurs_count,
                'permission_ids' => $r->permissions->pluck('id')->values()->all(),
            ]);

        $permissions = Permission::orderBy('module')
            ->orderBy('id')
            ->get(['id', 'code', 'module', 'description']);

        return Inertia::render('Admin/RolesPermissions', [
            'roles' => $roles,
            'permissions' => $permissions,
        ]);
    }

    public function syncPermissions(Request $request, Role $role): RedirectResponse
    {
        $validated = $request->validate([
            'permission_ids' => ['array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ]);

        $permissionIds = $validated['permission_ids'] ?? [];

        if ($role->code === Role::ADMIN) {
            $criticalIds = Permission::whereIn('code', ['users.manage', 'roles.manage', 'audit.view'])
                ->pluck('id')
                ->all();
            $permissionIds = array_values(array_unique(array_merge($permissionIds, $criticalIds)));
        }

        $role->permissions()->sync($permissionIds);

        AuditLogger::log(
            action: 'ROLE_PERMISSIONS_MODIFIEES',
            tableCible: 'role_permissions',
            enregistrementId: $role->id,
            details: sprintf(
                'Mise à jour des permissions du rôle %s (%d permission(s))',
                $role->code,
                count($permissionIds)
            ),
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with('success', "Permissions du rôle {$role->libelle} enregistrées.");
    }

    public function storeRole(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'regex:/^[A-Z0-9_]+$/', 'unique:roles,code'],
            'libelle' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
        ]);

        $role = Role::create($validated);

        AuditLogger::log(
            action: 'ROLE_CREE',
            tableCible: 'roles',
            enregistrementId: $role->id,
            details: "Création du rôle {$role->code} ({$role->libelle})",
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with('success', "Rôle {$role->libelle} créé.");
    }

    public function storePermission(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:80', 'regex:/^[a-z0-9_.]+$/', 'unique:permissions,code'],
            'module' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $validated['module'] = strtoupper($validated['module']);
        $permission = Permission::create($validated);

        // Accorder automatiquement au rôle ADMIN
        if ($adminRole = Role::where('code', Role::ADMIN)->first()) {
            $adminRole->permissions()->syncWithoutDetaching([$permission->id]);
        }

        AuditLogger::log(
            action: 'PERMISSION_CREEE',
            tableCible: 'permissions',
            enregistrementId: $permission->id,
            details: "Création de la permission {$permission->code} (module {$permission->module})",
            utilisateurId: $request->user()->id,
            request: $request
        );

        return back()->with('success', "Permission {$permission->code} créée.");
    }
}
