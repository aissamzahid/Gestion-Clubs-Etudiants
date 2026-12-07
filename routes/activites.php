<?php

/*
|--------------------------------------------------------------------------
| Routes du module Activités, validations et réservations (Abderrahim)
|--------------------------------------------------------------------------
| À inclure à la fin de routes/api.php :
|     require __DIR__ . '/activites.php';
| Toutes les routes sont préfixées par /api et protégées par Sanctum.
*/

use App\Http\Controllers\Api\ActiviteController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\SalleController;
use App\Http\Controllers\Api\SuiviActiviteController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {

    // ---- Activités ------------------------------------------------------
    Route::get('activites-en-attente', [SuiviActiviteController::class, 'enAttente']);
    Route::apiResource('activites', ActiviteController::class)
        ->parameters(['activites' => 'activite']);

    Route::prefix('activites/{activite}')->group(function () {
        Route::post('soumettre', [ActiviteController::class, 'soumettre']);
        Route::post('decision',  [ActiviteController::class, 'decider']);
        Route::post('annuler',   [ActiviteController::class, 'annuler']);
        Route::post('realiser',  [ActiviteController::class, 'realiser']);
        Route::post('archiver',  [ActiviteController::class, 'archiver']);
        Route::get('historique', [ActiviteController::class, 'historique']);

        Route::post('reservations', [ReservationController::class, 'store']);
    });

    // ---- Salles ---------------------------------------------------------
    Route::get('salles/disponibles', [SalleController::class, 'disponibles']);
    Route::get('salles',             [SalleController::class, 'index']);
    Route::post('salles',            [SalleController::class, 'store']);
    Route::put('salles/{salle}',     [SalleController::class, 'update']);

    // ---- Réservations ---------------------------------------------------
    Route::get('reservations', [ReservationController::class, 'index']);
    Route::prefix('reservations/{reservation}')->group(function () {
        Route::post('confirmer', [ReservationController::class, 'confirmer']);
        Route::post('refuser',   [ReservationController::class, 'refuser']);
        Route::post('annuler',   [ReservationController::class, 'annuler']);
    });

    // ---- Calendrier et suivi --------------------------------------------
    Route::get('calendrier',          [SuiviActiviteController::class, 'calendrier']);
    Route::get('historique-demandes', [SuiviActiviteController::class, 'historique']);
    Route::get('suivi-activites',     [SuiviActiviteController::class, 'suivi']);
});
