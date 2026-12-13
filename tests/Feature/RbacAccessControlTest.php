<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class RbacAccessControlTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
    }

    private function userForRole(string $roleCode): User
    {
        return User::whereHas('role', fn ($q) => $q->where('code', $roleCode))->firstOrFail();
    }

    public function test_unauthenticated_users_are_redirected_to_login(): void
    {
        $this->get('/admin/utilisateurs')->assertRedirect('/login');
        $this->get('/president/dashboard')->assertRedirect('/login');
        $this->get('/etudiant/mes-clubs')->assertRedirect('/login');
    }

    public function test_etudiant_can_only_access_common_and_student_spaces(): void
    {
        $etudiant = $this->userForRole(Role::ETUDIANT);

        $this->actingAs($etudiant)->get('/etudiant/mes-clubs')->assertOk();
        $this->actingAs($etudiant)->get('/calendrier')->assertOk();
        $this->actingAs($etudiant)->get('/clubs')->assertOk();

        $this->actingAs($etudiant)->get('/president/dashboard')->assertForbidden();
        $this->actingAs($etudiant)->get('/parrain/mon-club')->assertForbidden();
        $this->actingAs($etudiant)->get('/ade/coordination')->assertForbidden();
        $this->actingAs($etudiant)->get('/administration/salles')->assertForbidden();
        $this->actingAs($etudiant)->get('/vie-estudiantine/validation')->assertForbidden();
        $this->actingAs($etudiant)->get('/admin/utilisateurs')->assertForbidden();

        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $etudiant->id,
            'action' => 'ACCES_REFUSE_ROLE',
        ]);
    }

    public function test_bureau_club_access_matches_its_permissions(): void
    {
        $bureau = $this->userForRole(Role::BUREAU_CLUB);

        $this->actingAs($bureau)->get('/president/dashboard')->assertOk();
        $this->actingAs($bureau)->get('/president/nouvelle-activite')->assertOk();
        $this->actingAs($bureau)->get('/president/membres')->assertOk();
        $this->actingAs($bureau)->get('/etudiant/mes-clubs')->assertOk();

        $this->actingAs($bureau)->get('/parrain/mon-club')->assertForbidden();
        $this->actingAs($bureau)->get('/ade/coordination')->assertForbidden();
        $this->actingAs($bureau)->get('/administration/salles')->assertForbidden();
        $this->actingAs($bureau)->get('/admin/utilisateurs')->assertForbidden();
    }

    public function test_parrain_and_ade_and_administration_roles_have_strict_isolation(): void
    {
        $parrain = $this->userForRole(Role::MARRAINE_PARRAIN);
        $this->actingAs($parrain)->get('/parrain/mon-club')->assertOk();
        $this->actingAs($parrain)->get('/ade/coordination')->assertForbidden();
        $this->actingAs($parrain)->get('/president/dashboard')->assertForbidden();

        $ade = $this->userForRole(Role::MEMBRE_ADE);
        $this->actingAs($ade)->get('/ade/coordination')->assertOk();
        $this->actingAs($ade)->get('/ade/bureau')->assertOk();
        $this->actingAs($ade)->get('/parrain/mon-club')->assertForbidden();
        $this->actingAs($ade)->get('/administration/salles')->assertForbidden();

        $vd = $this->userForRole(Role::VICE_DIRECTEUR);
        $this->actingAs($vd)->get('/administration/salles')->assertOk();
        $this->actingAs($vd)->get('/administration/controle')->assertOk();
        $this->actingAs($vd)->get('/vie-estudiantine/validation')->assertOk();
        $this->actingAs($vd)->get('/admin/utilisateurs')->assertForbidden();

        $sg = $this->userForRole(Role::SECRETAIRE_GENERALE);
        $this->actingAs($sg)->get('/vie-estudiantine/validation')->assertOk();
        $this->actingAs($sg)->get('/administration/controle')->assertOk();
        $this->actingAs($sg)->get('/administration/salles')->assertForbidden();

        $rve = $this->userForRole(Role::RESPONSABLE_VIE_ESTUDIANTINE);
        $this->actingAs($rve)->get('/vie-estudiantine/validation')->assertOk();
        $this->actingAs($rve)->get('/administration/salles')->assertOk();
        $this->actingAs($rve)->get('/admin/roles-permissions')->assertForbidden();
    }

    public function test_admin_has_full_access_and_gate_resolution(): void
    {
        $admin = $this->userForRole(Role::ADMIN);

        $this->actingAs($admin)->get('/admin/utilisateurs')->assertOk();
        $this->actingAs($admin)->get('/admin/roles-permissions')->assertOk();
        $this->actingAs($admin)->get('/admin/journal-audit')->assertOk();
        $this->actingAs($admin)->get('/administration/salles')->assertOk();
        $this->actingAs($admin)->get('/president/dashboard')->assertOk();

        $this->assertTrue(Gate::forUser($admin)->allows('users.manage'));
        $this->assertTrue(Gate::forUser($admin)->allows('activites.valider_4'));
    }

    public function test_deactivated_user_is_logged_out_by_active_middleware(): void
    {
        $user = $this->userForRole(Role::ETUDIANT);
        $this->actingAs($user);

        $user->update(['est_actif' => false]);

        $response = $this->get('/etudiant/mes-clubs');
        $response->assertRedirect('/login');
        $this->assertGuest();

        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $user->id,
            'action' => 'SESSION_REVOQUEE_COMPTE_INACTIF',
        ]);
    }

    public function test_dashboard_redirects_according_to_role(): void
    {
        $this->actingAs($this->userForRole(Role::ADMIN))
            ->get('/dashboard')
            ->assertRedirect(route('admin.users.index'));

        $this->actingAs($this->userForRole(Role::BUREAU_CLUB))
            ->get('/dashboard')
            ->assertRedirect(route('president.dashboard'));

        $this->actingAs($this->userForRole(Role::MARRAINE_PARRAIN))
            ->get('/dashboard')
            ->assertRedirect(route('parrain.mon-club'));

        $this->actingAs($this->userForRole(Role::MEMBRE_ADE))
            ->get('/dashboard')
            ->assertRedirect(route('ade.coordination'));

        $this->actingAs($this->userForRole(Role::VICE_DIRECTEUR))
            ->get('/dashboard')
            ->assertRedirect(route('administration.salles'));

        $this->actingAs($this->userForRole(Role::ETUDIANT))
            ->get('/dashboard')
            ->assertRedirect(route('etudiant.mes-clubs'));
    }
}
