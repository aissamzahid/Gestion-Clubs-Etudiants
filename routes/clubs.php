<?php

/*
|--------------------------------------------------------------------------
| Module Gestion des Clubs, Membres, Adhésions & Bureaux (Aissam)
|--------------------------------------------------------------------------
| Inclus depuis routes/web.php, à l'intérieur du groupe ['auth', 'active'].
*/

use App\Http\Controllers\Clubs\AdhesionController;
use App\Http\Controllers\Clubs\BureauController;
use App\Http\Controllers\Clubs\ClubController;
use Illuminate\Support\Facades\Route;

// Pages communes à tous les utilisateurs connectés
Route::get('/clubs', [ClubController::class, 'annuaire'])->name('clubs');
Route::get('/clubs/{id}', [ClubController::class, 'fiche'])->whereNumber('id')->name('clubs.show');

// Espace Étudiant : consulter ses clubs, postuler, quitter
Route::middleware('role:ETUDIANT,BUREAU_CLUB,MEMBRE_ADE')->group(function () {
    Route::get('/etudiant/mes-clubs', [AdhesionController::class, 'mesClubs'])->name('etudiant.mes-clubs');
    Route::post('/etudiant/adhesions', [AdhesionController::class, 'postuler'])->name('etudiant.adhesions.store');
    Route::post('/etudiant/adhesions/{id}/quitter', [AdhesionController::class, 'quitter'])->whereNumber('id')->name('etudiant.adhesions.quitter');
});

// Espace Bureau / Président de Club : membres, adhésions, postes bureau et infos du club
Route::middleware('role:BUREAU_CLUB')->group(function () {
    Route::get('/president/membres', [BureauController::class, 'membresClub'])
        ->middleware('permission:membres.manage')
        ->name('president.membres');

    Route::patch('/president/club/{id}', [ClubController::class, 'update'])
        ->whereNumber('id')
        ->middleware('permission:clubs.crud')
        ->name('president.club.update');

    Route::middleware('permission:membres.manage')->group(function () {
        Route::post('/president/adhesions/{id}/decider', [AdhesionController::class, 'decider'])->whereNumber('id')->name('president.adhesions.decider');
        Route::post('/president/adhesions/{id}/statut', [AdhesionController::class, 'changerStatut'])->whereNumber('id')->name('president.adhesions.statut');
        Route::post('/president/membres/ajouter', [AdhesionController::class, 'ajouterDirect'])->name('president.membres.store');
        Route::post('/president/membres/{etudiantId}/poste', [BureauController::class, 'attribuerPoste'])->whereNumber('etudiantId')->name('president.membres.poste');
    });
});

// Espace ADE : gestion du bureau exécutif ADE et historique des mandats
Route::middleware(['role:MEMBRE_ADE', 'permission:activites.aviser_2'])->group(function () {
    Route::get('/ade/bureau', [BureauController::class, 'bureauAde'])->name('ade.bureau');
    Route::post('/ade/bureau', [BureauController::class, 'storeMembreAde'])->name('ade.bureau.store');
    Route::delete('/ade/bureau/{id}', [BureauController::class, 'destroyMembreAde'])->whereNumber('id')->name('ade.bureau.destroy');
});

// Espace Administration : création, modification, statut des clubs, mandats, postes et parrains
Route::middleware('role:VICE_DIRECTEUR,SECRETAIRE_GENERALE,RESPONSABLE_VIE_ESTUDIANTINE')->group(function () {
    Route::get('/administration/controle', [ClubController::class, 'controle'])->name('administration.controle');

    Route::middleware('permission:clubs.crud')->group(function () {
        Route::post('/administration/clubs', [ClubController::class, 'store'])->name('administration.clubs.store');
        Route::patch('/administration/clubs/{id}', [ClubController::class, 'update'])->whereNumber('id')->name('administration.clubs.update');
        Route::patch('/administration/clubs/{id}/statut', [ClubController::class, 'changerStatut'])->whereNumber('id')->name('administration.clubs.statut');
        Route::post('/administration/mandats', [ClubController::class, 'storeMandat'])->name('administration.mandats.store');
        Route::post('/administration/mandats/{id}/activer', [ClubController::class, 'activerMandat'])->whereNumber('id')->name('administration.mandats.activer');
        Route::post('/administration/postes', [ClubController::class, 'storePoste'])->name('administration.postes.store');
        Route::post('/administration/parrains', [ClubController::class, 'storeParrain'])->name('administration.parrains.store');
    });
});
