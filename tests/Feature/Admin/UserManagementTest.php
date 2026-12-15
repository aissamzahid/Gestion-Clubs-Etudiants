<?php

namespace Tests\Feature\Admin;

use App\Models\Adhesion;
use App\Models\Club;
use App\Models\Mandat;
use App\Models\MembreBureauClub;
use App\Models\Permission;
use App\Models\Poste;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\ClubsSeeder;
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
        $etudiantRole = Role::where('code', Role::ETUDIANT)->firstOrFail();
        $this->actingAs($admin)
            ->patch("/admin/utilisateurs/{$created->id}", [
                'prenom' => 'Rachid',
                'nom' => 'Idrissi',
                'email' => 'r.idrissi@enset-media.ac.ma',
                'telephone' => '0661000099',
                'role_id' => $etudiantRole->id,
                'est_actif' => true,
            ])
            ->assertRedirect();

        $this->assertSame(Role::ETUDIANT, $created->refresh()->role_code);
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

    public function test_system_admin_can_change_an_administrative_email(): void
    {
        $secretaire = User::whereHas('role', fn ($query) => $query->where('code', Role::SECRETAIRE_GENERALE))->firstOrFail();
        $url = "/admin/utilisateurs/{$secretaire->id}";
        $donnees = [
            'prenom' => $secretaire->prenom,
            'nom' => $secretaire->nom,
            'email' => 'secretariat@example.com',
            'role_id' => $secretaire->role_id,
            'est_actif' => true,
        ];

        $this->actingAs($secretaire)->patch($url, $donnees)->assertForbidden();
        $admin = $this->admin();
        $this->actingAs($admin)->patch($url, $donnees)->assertSessionHas('success');

        $this->assertSame($donnees['email'], $secretaire->refresh()->email);
        $this->assertNull($secretaire->email_verified_at);
        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $admin->id,
            'action' => 'EMAIL_COMPTE_MODIFIE',
            'enregistrement_id' => $secretaire->id,
        ]);
    }

    public function test_granting_bureau_access_requires_a_club_post_and_current_mandate(): void
    {
        $etudiant = User::whereHas('role', fn ($query) => $query->where('code', Role::ETUDIANT))->firstOrFail();

        $this->actingAs($this->admin())->patch("/admin/utilisateurs/{$etudiant->id}", $this->donneesDeNomination($etudiant))
            ->assertSessionHasErrors(['club_id', 'poste_id', 'mandat_id']);

        $this->assertSame(Role::ETUDIANT, $etudiant->refresh()->role_code);
    }

    public function test_presidency_is_transferred_only_for_a_confirmed_affiliation(): void
    {
        $this->seed(ClubsSeeder::class);
        $admin = $this->admin();
        $etudiant = User::factory()->create([
            'role_id' => Role::where('code', Role::ETUDIANT)->firstOrFail()->id,
        ]);
        $club = Club::where('sigle', 'N7-SEC')->firstOrFail();
        $autreClub = Club::where('sigle', 'ENSET-BOT')->firstOrFail();
        $mandat = Mandat::where('est_courant', true)->firstOrFail();
        $poste = Poste::where('code', Poste::PRESIDENT)->firstOrFail();
        $sortant = MembreBureauClub::where('club_id', $club->id)->where('mandat_id', $mandat->id)
            ->where('poste_id', $poste->id)->where('est_actif', true)->firstOrFail();
        $titulaire = $sortant->etudiant->utilisateur;

        $this->actingAs($etudiant)->post('/etudiant/adhesions', ['club_id' => $club->id])->assertSessionHas('success');
        $adhesion = Adhesion::where('club_id', $club->id)->whereHas('etudiant', fn ($q) => $q->where('utilisateur_id', $etudiant->id))->firstOrFail();
        $this->actingAs($admin)->post("/president/adhesions/{$adhesion->id}/decider", ['decision' => 'VALIDEE'])
            ->assertSessionHas('success');

        $nomination = $this->donneesDeNomination($etudiant) + ['poste_id' => $poste->id, 'mandat_id' => $mandat->id];
        $url = "/admin/utilisateurs/{$etudiant->id}";
        $this->patch($url, $nomination + ['club_id' => $autreClub->id])->assertSessionHasErrors('club_id');
        $this->patch($url, $nomination + ['club_id' => $club->id])->assertSessionHasErrors('club_id');
        $this->assertTrue($sortant->refresh()->est_actif);
        $this->assertSame(Role::ETUDIANT, $etudiant->refresh()->role_code);

        $this->actingAs($titulaire)->post("/president/membres/{$adhesion->etudiant_id}/poste", [
            'club_id' => $club->id,
            'poste_id' => $poste->id,
        ])->assertSessionHas('error');

        $this->actingAs($admin)->patch($url, $nomination + [
            'club_id' => $club->id,
            'presidence_a_remplacer' => $sortant->id,
        ])->assertSessionHas('success');

        $this->assertSame(Role::BUREAU_CLUB, $etudiant->refresh()->role_code);
        $this->assertFalse($sortant->refresh()->est_actif);
        $this->assertNotNull($sortant->date_fin);
        $this->assertDatabaseHas('membres_bureau_club', [
            'club_id' => $club->id,
            'mandat_id' => $mandat->id,
            'etudiant_id' => $adhesion->etudiant_id,
            'poste_id' => $poste->id,
            'est_actif' => true,
        ]);
        $this->assertSame(Role::ETUDIANT, $titulaire->refresh()->role_code);

        $this->actingAs($etudiant)->post('/president/club-actif', ['club_id' => $autreClub->id])->assertForbidden();
        $this->post('/president/club-actif', ['club_id' => $club->id])->assertSessionHas('club_bureau_actif', $club->id);
    }

    private function donneesDeNomination(User $user): array
    {
        return [
            'prenom' => $user->prenom,
            'nom' => $user->nom,
            'email' => $user->email,
            'role_id' => Role::where('code', Role::BUREAU_CLUB)->firstOrFail()->id,
            'est_actif' => true,
        ];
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
