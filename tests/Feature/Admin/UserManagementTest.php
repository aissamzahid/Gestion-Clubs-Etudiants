<?php

namespace Tests\Feature\Admin;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
    }

    private function admin(): User
    {
        return User::whereHas('role', fn ($q) => $q->where('code', Role::ADMIN))->firstOrFail();
    }

    public function test_admin_can_create_update_toggle_and_delete_users(): void
    {
        $admin = $this->admin();
        $parrainRole = Role::where('code', Role::MARRAINE_PARRAIN)->firstOrFail();

        // Création
        $this->actingAs($admin)
            ->post('/admin/utilisateurs', [
                'prenom' => 'Rachid',
                'nom' => 'Idrissi',
                'email' => 'r.idrissi@enset-media.ac.ma',
                'telephone' => '0661000099',
                'role_id' => $parrainRole->id,
                'password' => 'secret1234',
                'est_actif' => true,
            ])
            ->assertRedirect();

        $created = User::where('email', 'r.idrissi@enset-media.ac.ma')->firstOrFail();
        $this->assertSame(Role::MARRAINE_PARRAIN, $created->role_code);
        $this->assertDatabaseHas('journal_audit', [
            'action' => 'UTILISATEUR_CREE',
            'enregistrement_id' => $created->id,
        ]);

        // Désactivation
        $this->actingAs($admin)
            ->patch("/admin/utilisateurs/{$created->id}/statut")
            ->assertRedirect();
        $this->assertFalse($created->refresh()->est_actif);

        // Mise à jour rôle
        $bureauRole = Role::where('code', Role::BUREAU_CLUB)->firstOrFail();
        $this->actingAs($admin)
            ->patch("/admin/utilisateurs/{$created->id}", [
                'prenom' => 'Rachid',
                'nom' => 'Idrissi',
                'email' => 'r.idrissi@enset-media.ac.ma',
                'telephone' => '0661000099',
                'role_id' => $bureauRole->id,
                'est_actif' => true,
            ])
            ->assertRedirect();

        $this->assertSame(Role::BUREAU_CLUB, $created->refresh()->role_code);
        $this->assertTrue($created->est_actif);

        // Suppression
        $this->actingAs($admin)
            ->delete("/admin/utilisateurs/{$created->id}")
            ->assertRedirect();
        $this->assertNull($created->fresh());
    }

    public function test_admin_cannot_deactivate_self(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->patch("/admin/utilisateurs/{$admin->id}/statut")
            ->assertSessionHas('error');

        $this->assertTrue($admin->refresh()->est_actif);
    }

    public function test_admin_can_sync_role_permissions_and_create_custom_role(): void
    {
        $admin = $this->admin();
        $etudiantRole = Role::where('code', Role::ETUDIANT)->firstOrFail();
        $perm = Permission::where('code', 'clubs.crud')->firstOrFail();

        $this->actingAs($admin)
            ->put("/admin/roles/{$etudiantRole->id}/permissions", [
                'permission_ids' => [$perm->id],
            ])
            ->assertRedirect();

        $this->assertTrue($etudiantRole->refresh()->permissions->contains('id', $perm->id));

        // Création rôle personnalisé
        $this->actingAs($admin)
            ->post('/admin/roles', [
                'code' => 'CHARGE_COM',
                'libelle' => 'Chargé de Communication',
                'description' => 'Diffusion des affiches',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('roles', ['code' => 'CHARGE_COM']);
    }

    public function test_admin_can_view_and_filter_audit_logs(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->get('/admin/journal-audit?action=CONNEXION_REUSSIE')
            ->assertOk();
    }
}
