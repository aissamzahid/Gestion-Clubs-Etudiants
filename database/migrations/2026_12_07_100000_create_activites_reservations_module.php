<?php

use App\Support\SqlFile;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Module "Activités, validations et réservations" (Abderrahim).
 *
 * La source unique du schéma est dans database/sql/activites_reservations/ :
 * les mêmes fichiers servent à cette migration, au rapport et aux tests SQL.
 *
 * Prérequis : les tables `clubs` et `users` doivent déjà exister
 * (leurs migrations doivent avoir une date antérieure à celle-ci).
 */
return new class extends Migration
{
    private function fichier(string $nom): string
    {
        return database_path('sql/activites_reservations/' . $nom);
    }

    public function up(): void
    {
        SqlFile::run($this->fichier('01_tables.sql'));
        SqlFile::run($this->fichier('02_triggers.sql'));
        SqlFile::run($this->fichier('03_procedures.sql'));
        SqlFile::run($this->fichier('04_vues.sql'));
    }

    public function down(): void
    {
        foreach ([
            'v_suivi_activites_club', 'v_historique_demandes', 'v_reservations_detail',
            'v_activites_en_attente', 'v_calendrier_activites',
        ] as $vue) {
            DB::unprepared("DROP VIEW IF EXISTS {$vue}");
        }

        foreach ([
            'salles_disponibles', 'annuler_reservation', 'traiter_reservation', 'reserver_salle',
            'archiver_activite', 'realiser_activite', 'annuler_activite', 'decider_activite',
            'soumettre_activite', 'verifier_conflit_reservation',
        ] as $procedure) {
            DB::unprepared("DROP PROCEDURE IF EXISTS {$procedure}");
        }

        // Les triggers sont supprimés avec leurs tables
        foreach (['historique_activites', 'reservations', 'decisions', 'activites', 'salles'] as $table) {
            DB::unprepared("DROP TABLE IF EXISTS {$table}");
        }
    }
};
