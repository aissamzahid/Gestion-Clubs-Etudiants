<?php

/*
|--------------------------------------------------------------------------
| Module Activités, validations et réservations (Abderrahim)
|--------------------------------------------------------------------------
| Inclus depuis routes/web.php, à l'intérieur du groupe ['auth', 'active'].
| Les noms des routes GET sont ceux déjà utilisés par l'interface.
*/

use App\Http\Controllers\Activites\ConsultationActiviteController;
use App\Http\Controllers\Activites\EspacePresidentController;
use App\Http\Controllers\Activites\SalleController;
use App\Http\Controllers\Activites\ValidationActiviteController;
use Illuminate\Support\Facades\Route;

// Pages communes à tous les utilisateurs connectés
Route::get('/calendrier', [ConsultationActiviteController::class, 'calendrier'])->name('calendrier');
Route::get('/activites/{id}', [ConsultationActiviteController::class, 'fiche'])->whereNumber('id')->name('activites.show');
Route::get('/historique', [ConsultationActiviteController::class, 'historique'])->name('historique');

// Bureau du club : proposer, suivre, annuler, bilans
Route::middleware('role:BUREAU_CLUB')->group(function () {
    Route::get('/president/dashboard', [EspacePresidentController::class, 'dashboard'])->name('president.dashboard');
    Route::post('/president/club-actif', [EspacePresidentController::class, 'selectionnerClub'])->name('president.club.select');

    Route::middleware('permission:activites.propose')->group(function () {
        Route::get('/president/nouvelle-activite', [EspacePresidentController::class, 'create'])->name('president.nouvelle-activite');
        Route::post('/president/activites', [EspacePresidentController::class, 'store'])->name('president.activites.store');
        Route::post('/activites/{id}/annuler', [EspacePresidentController::class, 'annuler'])->whereNumber('id')->name('activites.annuler');
    });

    Route::get('/president/bilan', [EspacePresidentController::class, 'bilans'])->name('president.bilan');
    Route::post('/president/bilan', [EspacePresidentController::class, 'deposerBilan'])->name('president.bilan.store');
});

// Étape 1 : Parrain / Marraine
Route::middleware(['role:MARRAINE_PARRAIN', 'permission:activites.valider_1'])->group(function () {
    Route::get('/parrain/mon-club', [ValidationActiviteController::class, 'espaceParrain'])->name('parrain.mon-club');
    Route::post('/parrain/activites/{id}/decision', [ValidationActiviteController::class, 'decisionParrain'])->whereNumber('id')->name('parrain.decision');
    Route::post('/parrain/activites/{id}/viser-bilan', [ValidationActiviteController::class, 'viserBilan'])->whereNumber('id')->name('parrain.viser-bilan');
});

// Étape 2 : ADE
Route::middleware(['role:MEMBRE_ADE', 'permission:activites.aviser_2'])->group(function () {
    Route::get('/ade/coordination', [ValidationActiviteController::class, 'coordinationAde'])->name('ade.coordination');
    Route::post('/ade/activites/{id}/avis', [ValidationActiviteController::class, 'avisAde'])->whereNumber('id')->name('ade.avis');
});

// Salles et réservations (étape 4 : Vice-Directeur, avec la Vie Estudiantine)
Route::middleware(['role:VICE_DIRECTEUR,RESPONSABLE_VIE_ESTUDIANTINE', 'permission:salles.reserver'])->group(function () {
    Route::get('/administration/salles', [SalleController::class, 'index'])->name('administration.salles');
    Route::post('/administration/salles', [SalleController::class, 'store'])->name('administration.salles.store');
    Route::post('/administration/reservations/{id}/confirmer', [SalleController::class, 'confirmer'])->whereNumber('id')->name('administration.reservations.confirmer');
    Route::post('/administration/reservations/{id}/refuser', [SalleController::class, 'refuser'])->whereNumber('id')->name('administration.reservations.refuser');
});

// Étapes 3 et 4 : Vie Estudiantine, Vice-Directeur, Secrétaire Générale
Route::middleware('role:RESPONSABLE_VIE_ESTUDIANTINE,VICE_DIRECTEUR,SECRETAIRE_GENERALE')->group(function () {
    Route::get('/vie-estudiantine/validation', [ValidationActiviteController::class, 'validationFinale'])->name('vie-estudiantine.validation');
    Route::post('/vie-estudiantine/activites/{id}/decision', [ValidationActiviteController::class, 'decisionFinale'])
        ->whereNumber('id')
        ->middleware('permission:activites.boite_3,activites.valider_4')
        ->name('vie-estudiantine.decision');
    Route::get('/vie-estudiantine/historique', [ConsultationActiviteController::class, 'historiqueVieEstudiantine'])->name('vie-estudiantine.historique');
});
