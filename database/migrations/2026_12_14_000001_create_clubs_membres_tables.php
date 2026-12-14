<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tables du Module 2 (Aissam) alignées sur le MPD MySQL (enset_parauniv_db) :
     * marraines_parrains, etudiants, mandats, postes, clubs, adhesions,
     * membres_bureau_club, membres_ade.
     */
    public function up(): void
    {
        if (! Schema::hasTable('marraines_parrains')) {
            Schema::create('marraines_parrains', function (Blueprint $table) {
                $table->id();
                $table->foreignId('utilisateur_id')
                    ->nullable()
                    ->unique('uk_mp_utilisateur')
                    ->constrained('utilisateurs')
                    ->nullOnDelete()
                    ->cascadeOnUpdate();
                $table->string('nom', 80);
                $table->string('prenom', 80);
                $table->string('email', 150)->unique('uk_mp_email');
                $table->string('telephone', 25)->nullable();
                $table->string('departement', 120);
                $table->string('grade', 80)->nullable();
                $table->string('type_encadrant', 20)->default('PARRAIN');
                $table->string('photo_url', 255)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('etudiants')) {
            Schema::create('etudiants', function (Blueprint $table) {
                $table->id();
                $table->foreignId('utilisateur_id')
                    ->nullable()
                    ->unique('uk_etudiants_utilisateur')
                    ->constrained('utilisateurs')
                    ->nullOnDelete()
                    ->cascadeOnUpdate();
                $table->string('cne', 30)->unique('uk_etudiants_cne');
                $table->string('code_apogee', 30)->unique('uk_etudiants_apogee');
                $table->string('nom', 80);
                $table->string('prenom', 80);
                $table->string('email', 150)->unique('uk_etudiants_email');
                $table->string('telephone', 25)->nullable();
                $table->string('filiere', 100);
                $table->string('niveau', 30);
                $table->string('photo_url', 255)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('mandats')) {
            Schema::create('mandats', function (Blueprint $table) {
                $table->id();
                $table->string('libelle', 30)->unique('uk_mandats_libelle');
                $table->date('date_debut');
                $table->date('date_fin');
                $table->boolean('est_courant')->default(false);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('postes')) {
            Schema::create('postes', function (Blueprint $table) {
                $table->id();
                $table->string('code', 40)->unique('uk_postes_code');
                $table->string('libelle', 100);
                $table->unsignedSmallInteger('niveau_hierarchique')->default(10);
                $table->string('portee', 20)->default('COMMUN');
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('clubs')) {
            Schema::create('clubs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('marraine_parrain_id')
                    ->constrained('marraines_parrains')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->string('nom', 120)->unique('uk_clubs_nom');
                $table->string('sigle', 25)->unique('uk_clubs_sigle');
                $table->text('description')->nullable();
                $table->string('logo_url', 255)->nullable();
                $table->string('email_contact', 150)->nullable();
                $table->date('date_creation')->nullable();
                $table->string('statut', 20)->default('ACTIF');
                $table->timestamps();

                $table->index('marraine_parrain_id', 'idx_clubs_marraine_parrain');
            });
        }

        if (! Schema::hasTable('adhesions')) {
            Schema::create('adhesions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('club_id')
                    ->constrained('clubs')
                    ->cascadeOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('etudiant_id')
                    ->constrained('etudiants')
                    ->cascadeOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('mandat_id')
                    ->constrained('mandats')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->date('date_adhesion');
                $table->string('statut', 20)->default('EN_ATTENTE');
                $table->timestamps();

                $table->unique(['club_id', 'etudiant_id', 'mandat_id'], 'uk_adhesion_club_etudiant_mandat');
                $table->index('etudiant_id', 'idx_adhesions_etudiant');
                $table->index('mandat_id', 'idx_adhesions_mandat');
            });
        }

        if (! Schema::hasTable('membres_bureau_club')) {
            Schema::create('membres_bureau_club', function (Blueprint $table) {
                $table->id();
                $table->foreignId('club_id')
                    ->constrained('clubs')
                    ->cascadeOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('etudiant_id')
                    ->constrained('etudiants')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('mandat_id')
                    ->constrained('mandats')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('poste_id')
                    ->constrained('postes')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->date('date_debut');
                $table->date('date_fin')->nullable();
                $table->boolean('est_actif')->default(true);
                $table->timestamps();

                $table->unique(['club_id', 'etudiant_id', 'mandat_id'], 'uk_mbc_club_etudiant_mandat');
                $table->index('mandat_id', 'idx_mbc_mandat');
                $table->index('poste_id', 'idx_mbc_poste');
            });
        }

        if (! Schema::hasTable('membres_ade')) {
            Schema::create('membres_ade', function (Blueprint $table) {
                $table->id();
                $table->foreignId('etudiant_id')
                    ->constrained('etudiants')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('mandat_id')
                    ->constrained('mandats')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('poste_id')
                    ->constrained('postes')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->date('date_debut');
                $table->date('date_fin')->nullable();
                $table->boolean('est_actif')->default(true);
                $table->timestamps();

                $table->unique(['etudiant_id', 'mandat_id'], 'uk_ade_etudiant_mandat');
                $table->index('mandat_id', 'idx_ade_mandat');
                $table->index('poste_id', 'idx_ade_poste');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('membres_ade');
        Schema::dropIfExists('membres_bureau_club');
        Schema::dropIfExists('adhesions');
        Schema::dropIfExists('clubs');
        Schema::dropIfExists('postes');
        Schema::dropIfExists('mandats');
        Schema::dropIfExists('etudiants');
        Schema::dropIfExists('marraines_parrains');
    }
};
