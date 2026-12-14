<?php

namespace Tests\Feature\Clubs;

use App\Models\Adhesion;
use App\Models\Club;
use App\Models\Etudiant;
use App\Models\Mandat;
use App\Models\MarraineParrain;
use App\Models\MembreAde;
use App\Models\MembreBureauClub;
use App\Models\Poste;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\ClubsSeeder;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class GestionClubsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
        $this->seed(ClubsSeeder::class);
    }

    private function user(string $email): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    public function test_annuaire_et_fiche_club_affichent_les_clubs_et_historique_des_mandats(): void
    {
        $etudiant = $this->user('salma.etudiant@enset-media.ac.ma');
        $club = Club::where('sigle', 'N7-SEC')->firstOrFail();

        $this->actingAs($etudiant)
            ->get('/clubs')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Common/Annuaire')
                ->where('mandatCourant', '2026-2027')
                ->has('clubs', 4)
                ->has('bureauAde', 3)
            );

        $this->actingAs($etudiant)
            ->get("/clubs/{$club->id}")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Common/FicheClub')
                ->where('club.sigle', 'N7-SEC')
                ->has('club.bureau', 4)
                ->has('club.historique_mandats', 3)
            );
    }

    public function test_administration_peut_creer_modifier_et_suspendre_un_club(): void
    {
        $rve = $this->user('resp.parauniv@enset-media.ac.ma');
        $parrain = MarraineParrain::firstOrFail();

        $this->actingAs($rve)->post('/administration/clubs', [
            'nom' => 'Club Intelligence Artificielle ENSET',
            'sigle' => 'ENSET-AI',
            'marraine_parrain_id' => $parrain->id,
            'email_contact' => 'ai@enset-media.ac.ma',
            'description' => 'Club dédié au Machine Learning.',
        ])->assertRedirect();

        $club = Club::where('sigle', 'ENSET-AI')->firstOrFail();
        $this->assertSame('ACTIF', $club->statut);

        // Doublon de sigle refusé avec flash error
        $this->actingAs($rve)->post('/administration/clubs', [
            'nom' => 'Autre Nom Club',
            'sigle' => 'ENSET-AI',
            'marraine_parrain_id' => $parrain->id,
        ])->assertSessionHas('error');

        // Modification & suspension
        $this->actingAs($rve)->patch("/administration/clubs/{$club->id}", [
            'nom' => 'Club IA & Data ENSET',
            'sigle' => 'ENSET-AI',
            'marraine_parrain_id' => $parrain->id,
            'description' => 'Data science et IA.',
        ])->assertSessionHas('success');

        $this->actingAs($rve)->patch("/administration/clubs/{$club->id}/statut", [
            'statut' => 'SUSPENDU',
        ])->assertSessionHas('success');

        $this->assertSame('Club IA & Data ENSET', $club->fresh()->nom);
        $this->assertSame('SUSPENDU', $club->fresh()->statut);
        $this->assertDatabaseHas('journal_audit', ['action' => 'CLUB_CREE', 'enregistrement_id' => $club->id]);
    }

    public function test_etudiant_sans_permission_ne_peut_pas_creer_de_club(): void
    {
        $etudiant = $this->user('salma.etudiant@enset-media.ac.ma');
        $parrain = MarraineParrain::firstOrFail();

        $this->actingAs($etudiant)->post('/administration/clubs', [
            'nom' => 'Club Pirate',
            'sigle' => 'PIRATE',
            'marraine_parrain_id' => $parrain->id,
        ])->assertForbidden();
    }

    public function test_cycle_complet_adhesion_bureau_poste_et_retrait_conserve_historique(): void
    {
        $etudiantUser = User::factory()->create([
            'role_id' => Role::where('code', Role::ETUDIANT)->firstOrFail()->id,
            'nom' => 'Bennani',
            'prenom' => 'Amine',
            'email' => 'amine.bennani@enset-media.ac.ma',
            'est_actif' => true,
        ]);
        $president = $this->user('aissam.kabbaj@enset-media.ac.ma');
        $club = Club::where('sigle', 'N7-SEC')->firstOrFail();
        $mandat = Mandat::where('est_courant', true)->firstOrFail();

        // 1. L'étudiant postule
        $this->actingAs($etudiantUser)->post('/etudiant/adhesions', [
            'club_id' => $club->id,
            'filiere' => 'GLSID',
            'niveau' => '1ère année CI',
        ])->assertSessionHas('success');

        $etudiantProfil = Etudiant::where('utilisateur_id', $etudiantUser->id)->firstOrFail();
        $adhesion = Adhesion::where('club_id', $club->id)
            ->where('etudiant_id', $etudiantProfil->id)
            ->where('mandat_id', $mandat->id)
            ->firstOrFail();
        $this->assertSame(Adhesion::STATUT_EN_ATTENTE, $adhesion->statut);

        // Doublon de candidature dans le même mandat refusé
        $this->actingAs($etudiantUser)->post('/etudiant/adhesions', [
            'club_id' => $club->id,
        ])->assertSessionHas('error');

        // 2. Le bureau accepte la candidature
        $this->actingAs($president)->post("/president/adhesions/{$adhesion->id}/decider", [
            'decision' => 'VALIDEE',
        ])->assertSessionHas('success');
        $this->assertSame(Adhesion::STATUT_VALIDEE, $adhesion->fresh()->statut);

        // 3. Le bureau attribue un poste dans le bureau exécutif
        $posteVp = Poste::where('code', 'VPRES')->firstOrFail();
        $this->actingAs($president)->post("/president/membres/{$etudiantProfil->id}/poste", [
            'club_id' => $club->id,
            'poste_id' => $posteVp->id,
        ])->assertSessionHas('success');

        $this->assertDatabaseHas('membres_bureau_club', [
            'club_id' => $club->id,
            'etudiant_id' => $etudiantProfil->id,
            'mandat_id' => $mandat->id,
            'poste_id' => $posteVp->id,
            'est_actif' => true,
        ]);

        // 4. L'étudiant quitte le club : l'adhésion passe à EXPIREE (historique conservé) et le poste est clôturé
        $this->actingAs($etudiantUser)->post("/etudiant/adhesions/{$adhesion->id}/quitter")
            ->assertSessionHas('success');

        $this->assertSame(Adhesion::STATUT_EXPIREE, $adhesion->fresh()->statut);
        $membreBureau = MembreBureauClub::where('club_id', $club->id)
            ->where('etudiant_id', $etudiantProfil->id)
            ->where('mandat_id', $mandat->id)
            ->firstOrFail();
        $this->assertFalse($membreBureau->est_actif);
        $this->assertNotNull($membreBureau->date_fin);
    }

    public function test_impossible_de_postuler_a_un_club_suspendu(): void
    {
        $etudiant = $this->user('salma.etudiant@enset-media.ac.ma');
        $club = Club::where('sigle', 'CSC-ENSET')->firstOrFail();
        $club->update(['statut' => Club::STATUT_SUSPENDU]);

        $this->actingAs($etudiant)->post('/etudiant/adhesions', [
            'club_id' => $club->id,
        ])->assertSessionHas('error');
    }

    public function test_gestion_mandats_et_bascule_mandat_courant(): void
    {
        $admin = $this->user('admin.sgbdr@enset-media.ac.ma');

        $this->actingAs($admin)->post('/administration/mandats', [
            'libelle' => '2027-2028',
            'date_debut' => '2027-09-15',
            'date_fin' => '2028-07-15',
            'est_courant' => true,
        ])->assertSessionHas('success');

        $this->assertSame(1, Mandat::where('est_courant', true)->count());
        $this->assertTrue(Mandat::where('libelle', '2027-2028')->firstOrFail()->est_courant);
        $this->assertFalse(Mandat::where('libelle', '2026-2027')->firstOrFail()->est_courant);
    }

    public function test_gestion_bureau_ade_et_conservation_historique(): void
    {
        $adeUser = $this->user('ade.president@enset-media.ac.ma');
        $etudiant = Etudiant::where('email', 'hajar.amrani@enset-media.ac.ma')->firstOrFail();
        $posteTres = Poste::where('code', 'TRES')->firstOrFail();
        $mandat = Mandat::where('est_courant', true)->firstOrFail();

        $this->actingAs($adeUser)->post('/ade/bureau', [
            'etudiant_id' => $etudiant->id,
            'poste_id' => $posteTres->id,
        ])->assertSessionHas('success');

        $membre = MembreAde::where('etudiant_id', $etudiant->id)
            ->where('mandat_id', $mandat->id)
            ->firstOrFail();
        $this->assertTrue($membre->est_actif);

        $this->actingAs($adeUser)->delete("/ade/bureau/{$membre->id}")
            ->assertSessionHas('success');

        $this->assertFalse($membre->fresh()->est_actif);
        $this->assertNotNull($membre->fresh()->date_fin);
    }
}
