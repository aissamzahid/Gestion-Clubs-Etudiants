<?php

use App\Http\Controllers\ProfileController;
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

Route::get('/dashboard', function () {
    return redirect()->route('calendrier');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/test', fn () => Inertia::render('Common/Test'))->name('test');
});

Route::middleware('auth')->group(function () {
    // Sélecteur de rôle temporaire [DEV]
    Route::post('/dev/role', function (Request $request) {
        $request->session()->put('dev_role', $request->input('role'));
        return back();
    })->name('dev.role');

    // Pages communes
    Route::get('/calendrier', fn () => Inertia::render('Common/Calendrier'))->name('calendrier');
    Route::get('/clubs', fn () => Inertia::render('Common/Annuaire'))->name('clubs');
    Route::get('/clubs/{id}', fn ($id) => Inertia::render('Common/FicheClub', ['id' => (int) $id]))->name('clubs.show');
    Route::get('/activites/{id}', fn ($id) => Inertia::render('Common/FicheActivite', ['id' => (int) $id]))->name('activites.show');
    Route::get('/historique', fn () => Inertia::render('Common/Historique'))->name('historique');

    // Espace Étudiant
    Route::get('/etudiant/mes-clubs', fn () => Inertia::render('Etudiant/MesClubs'))->name('etudiant.mes-clubs');

    // Espace Parrain
    Route::get('/parrain/mon-club', fn () => Inertia::render('Parrain/MonClub'))->name('parrain.mon-club');

    // Espace Président
    Route::get('/president/dashboard', fn () => Inertia::render('President/Dashboard'))->name('president.dashboard');
    Route::get('/president/nouvelle-activite', fn () => Inertia::render('President/NouvelleActivite'))->name('president.nouvelle-activite');
    Route::get('/president/membres', fn () => Inertia::render('President/Membres'))->name('president.membres');
    Route::get('/president/bilan', fn () => Inertia::render('President/Bilan'))->name('president.bilan');

    // Espace ADE
    Route::get('/ade/coordination', fn () => Inertia::render('Ade/Coordination'))->name('ade.coordination');
    Route::get('/ade/bureau', fn () => Inertia::render('Ade/Bureau'))->name('ade.bureau');

    // Espace Administration
    Route::get('/administration/salles', fn () => Inertia::render('Administration/Salles'))->name('administration.salles');
    Route::get('/administration/controle', fn () => Inertia::render('Administration/Controle'))->name('administration.controle');

    // Espace Vie Estudiantine
    Route::get('/vie-estudiantine/validation', fn () => Inertia::render('VieEstudiantine/ValidationFinale'))->name('vie-estudiantine.validation');
    Route::get('/vie-estudiantine/historique', fn () => Inertia::render('VieEstudiantine/Historique'))->name('vie-estudiantine.historique');
});

require __DIR__.'/auth.php';