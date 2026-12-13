<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Aligné sur le MPD MySQL (enset_parauniv_db) : roles, permissions, role_permissions,
     * utilisateurs, journal_audit, notifications, ainsi que les tables techniques Laravel.
     */
    public function up(): void
    {
        if (! Schema::hasTable('roles')) {
            Schema::create('roles', function (Blueprint $table) {
                $table->id();
                $table->string('code', 50)->unique('uk_roles_code');
                $table->string('libelle', 100);
                $table->text('description')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('permissions')) {
            Schema::create('permissions', function (Blueprint $table) {
                $table->id();
                $table->string('code', 80)->unique('uk_permissions_code');
                $table->string('module', 60)->index('idx_permissions_module');
                $table->string('description', 255)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('role_permissions')) {
            Schema::create('role_permissions', function (Blueprint $table) {
                $table->foreignId('role_id')
                    ->constrained('roles')
                    ->cascadeOnDelete()
                    ->cascadeOnUpdate();
                $table->foreignId('permission_id')
                    ->constrained('permissions')
                    ->cascadeOnDelete()
                    ->cascadeOnUpdate();
                $table->primary(['role_id', 'permission_id']);
            });
        }

        if (! Schema::hasTable('utilisateurs')) {
            Schema::create('utilisateurs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('role_id')
                    ->constrained('roles')
                    ->restrictOnDelete()
                    ->cascadeOnUpdate();
                $table->string('nom', 80);
                $table->string('prenom', 80);
                $table->string('email', 150)->unique('uk_utilisateurs_email');
                $table->timestamp('email_verified_at')->nullable();
                $table->string('mot_de_passe', 255);
                $table->string('telephone', 25)->nullable();
                $table->string('photo_url', 255)->nullable();
                $table->boolean('est_actif')->default(true);
                $table->dateTime('derniere_connexion')->nullable();
                $table->rememberToken();
                $table->timestamps();

                $table->index('role_id', 'idx_utilisateurs_role');
            });
        }

        if (! Schema::hasTable('password_reset_tokens')) {
            Schema::create('password_reset_tokens', function (Blueprint $table) {
                $table->string('email')->primary();
                $table->string('token');
                $table->timestamp('created_at')->nullable();
            });
        }

        if (! Schema::hasTable('sessions')) {
            Schema::create('sessions', function (Blueprint $table) {
                $table->string('id')->primary();
                $table->foreignId('user_id')->nullable()->index();
                $table->string('ip_address', 45)->nullable();
                $table->text('user_agent')->nullable();
                $table->longText('payload');
                $table->integer('last_activity')->index();
            });
        }

        if (! Schema::hasTable('journal_audit')) {
            Schema::create('journal_audit', function (Blueprint $table) {
                $table->id();
                $table->foreignId('utilisateur_id')
                    ->nullable()
                    ->constrained('utilisateurs')
                    ->nullOnDelete()
                    ->cascadeOnUpdate();
                $table->string('action', 80);
                $table->string('table_cible', 80);
                $table->unsignedBigInteger('enregistrement_id')->nullable();
                $table->text('details')->nullable();
                $table->string('adresse_ip', 45)->nullable();
                $table->timestamp('created_at')->nullable()->useCurrent();

                $table->index('utilisateur_id', 'idx_audit_utilisateur');
                $table->index(['table_cible', 'enregistrement_id'], 'idx_audit_table');
            });
        }

        if (! Schema::hasTable('notifications')) {
            Schema::create('notifications', function (Blueprint $table) {
                $table->id();
                $table->foreignId('utilisateur_id')
                    ->constrained('utilisateurs')
                    ->cascadeOnDelete()
                    ->cascadeOnUpdate();
                $table->unsignedBigInteger('activite_id')->nullable()->index('idx_notif_activite');
                $table->string('titre', 150);
                $table->text('message');
                $table->string('type_notification', 20)->default('INFO');
                $table->boolean('est_lu')->default(false);
                $table->dateTime('date_lecture')->nullable();
                $table->timestamps();

                $table->index(['utilisateur_id', 'est_lu'], 'idx_notif_utilisateur');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('journal_audit');
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('utilisateurs');
        Schema::dropIfExists('role_permissions');
        Schema::dropIfExists('permissions');
        Schema::dropIfExists('roles');
    }
};
