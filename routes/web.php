<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\RolePermissionController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Models\Role;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function (Request $request) {
    $roleCode = $request->user()?->role_code;

    return match ($roleCode) {
        Role::ADMIN => redirect()->route('admin.users.index'),
        Role::BUREAU_CLUB => redirect()->route('president.dashboard'),
        Role::MARRAINE_PARRAIN => redirect()->route('parrain.mon-club'),
        Role::MEMBRE_ADE => redirect()->route('ade.coordination'),
        Role::RESPONSABLE_VIE_ESTUDIANTINE, Role::SECRETAIRE_GENERALE => redirect()->route('vie-estudiantine.validation'),
        Role::VICE_DIRECTEUR => redirect()->route('administration.salles'),
        default => redirect()->route('etudiant.mes-clubs'),
    };
})->middleware(['auth', 'verified', 'active'])->name('dashboard');

Route::middleware(['auth', 'active'])->group(function () {
    // Profil utilisateur
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Notifications
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');

    // Pages communes à tous les utilisateurs connectés
    Route::get('/test', fn () => Inertia::render('Common/Test'))->name('test');
    Route::get('/calendrier', fn () => Inertia::render('Common/Calendrier'))->name('calendrier');
    Route::get('/clubs', fn () => Inertia::render('Common/Annuaire'))->name('clubs');
    Route::get('/clubs/{id}', fn ($id) => Inertia::render('Common/FicheClub', ['id' => (int) $id]))->name('clubs.show');
    Route::get('/activites/{id}', fn ($id) => Inertia::render('Common/FicheActivite', ['id' => (int) $id]))->name('activites.show');
    Route::get('/historique', fn () => Inertia::render('Common/Historique'))->name('historique');

    // Espace Étudiant (Étudiant, Bureau Club, ADE)
    Route::middleware('role:ETUDIANT,BUREAU_CLUB,MEMBRE_ADE')->group(function () {
        Route::get('/etudiant/mes-clubs', fn () => Inertia::render('Etudiant/MesClubs'))->name('etudiant.mes-clubs');
    });

    // Espace Parrain / Marraine (Étape 1)
    Route::middleware(['role:MARRAINE_PARRAIN', 'permission:activites.valider_1'])->group(function () {
        Route::get('/parrain/mon-club', fn () => Inertia::render('Parrain/MonClub'))->name('parrain.mon-club');
    });

    // Espace Bureau / Président de Club
    Route::middleware('role:BUREAU_CLUB')->group(function () {
        Route::get('/president/dashboard', fn () => Inertia::render('President/Dashboard'))->name('president.dashboard');
        Route::get('/president/nouvelle-activite', fn () => Inertia::render('President/NouvelleActivite'))
            ->middleware('permission:activites.propose')
            ->name('president.nouvelle-activite');
        Route::get('/president/membres', fn () => Inertia::render('President/Membres'))
            ->middleware('permission:membres.manage')
            ->name('president.membres');
        Route::get('/president/bilan', fn () => Inertia::render('President/Bilan'))->name('president.bilan');
    });

    // Espace ADE (Étape 2)
    Route::middleware(['role:MEMBRE_ADE', 'permission:activites.aviser_2'])->group(function () {
        Route::get('/ade/coordination', fn () => Inertia::render('Ade/Coordination'))->name('ade.coordination');
        Route::get('/ade/bureau', fn () => Inertia::render('Ade/Bureau'))->name('ade.bureau');
    });

    // Espace Administration & Salles (Vice-Directeur, Responsable VE, Secrétaire Générale)
    Route::get('/administration/salles', fn () => Inertia::render('Administration/Salles'))
        ->middleware(['role:VICE_DIRECTEUR,RESPONSABLE_VIE_ESTUDIANTINE', 'permission:salles.reserver'])
        ->name('administration.salles');
    Route::get('/administration/controle', fn () => Inertia::render('Administration/Controle'))
        ->middleware('role:VICE_DIRECTEUR,SECRETAIRE_GENERALE,RESPONSABLE_VIE_ESTUDIANTINE')
        ->name('administration.controle');

    // Espace Vie Estudiantine & Validation Finale (Étapes 3 & 4)
    Route::middleware('role:RESPONSABLE_VIE_ESTUDIANTINE,VICE_DIRECTEUR,SECRETAIRE_GENERALE')->group(function () {
        Route::get('/vie-estudiantine/validation', fn () => Inertia::render('VieEstudiantine/ValidationFinale'))->name('vie-estudiantine.validation');
        Route::get('/vie-estudiantine/historique', fn () => Inertia::render('VieEstudiantine/Historique'))->name('vie-estudiantine.historique');
    });

    // Espace Administrateur Système : Comptes, Rôles, Permissions & Audit (Abdessamad)
    Route::prefix('admin')->name('admin.')->middleware('role:ADMIN')->group(function () {
        Route::middleware('permission:users.manage')->group(function () {
            Route::get('/utilisateurs', [UserManagementController::class, 'index'])->name('users.index');
            Route::post('/utilisateurs', [UserManagementController::class, 'store'])->name('users.store');
            Route::patch('/utilisateurs/{utilisateur}', [UserManagementController::class, 'update'])->name('users.update');
            Route::patch('/utilisateurs/{utilisateur}/statut', [UserManagementController::class, 'toggleStatus'])->name('users.toggle');
            Route::delete('/utilisateurs/{utilisateur}', [UserManagementController::class, 'destroy'])->name('users.destroy');
        });

        Route::middleware('permission:roles.manage')->group(function () {
            Route::get('/roles-permissions', [RolePermissionController::class, 'index'])->name('roles.index');
            Route::put('/roles/{role}/permissions', [RolePermissionController::class, 'syncPermissions'])->name('roles.sync');
            Route::post('/roles', [RolePermissionController::class, 'storeRole'])->name('roles.store');
            Route::post('/permissions', [RolePermissionController::class, 'storePermission'])->name('permissions.store');
        });

        Route::middleware('permission:audit.view')->group(function () {
            Route::get('/journal-audit', [AuditLogController::class, 'index'])->name('audit.index');
        });
    });
});

require __DIR__.'/auth.php';
