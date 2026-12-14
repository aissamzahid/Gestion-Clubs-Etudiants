<?php

namespace Tests\Feature\Activites;

use App\Models\User;
use App\Services\Activites\RegleMetierException;
use App\Services\Activites\ServiceActivites;
use App\Services\Activites\ServiceReservations;
use App\Services\Activites\Workflow;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

/**
 * Module Activités & réservations (Abderrahim).
 *
 * Ces tests utilisent la base MySQL de Mustapha (schéma + triggers + procédures + données de test),
 * car le workflow repose sur ses procédures stockées. Ils sont ignorés sur la base SQLite des autres tests.
 *
 *   DB_CONNECTION=mysql DB_DATABASE=enset_parauniv_db php artisan test --filter=WorkflowActivitesTest
 *
 * Chaque test est annulé à la fin (DatabaseTransactions) : la base n'est pas modifiée.
 */
class WorkflowActivitesTest extends TestCase
{
    use DatabaseTransactions;

    private ServiceActivites $activites;
    private ServiceReservations $reservations;

    protected function setUp(): void
    {
        parent::setUp();

        if (DB::getDriverName() !== 'mysql' || ! Schema::hasTable('reservations_salles')) {
            $this->markTestSkipped('Nécessite la base MySQL enset_parauniv_db (scripts de Mustapha).');
        }

        $this->activites = app(ServiceActivites::class);
        $this->reservations = app(ServiceReservations::class);
    }

    private function user(string $email): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    private function statut(int $id): string
    {
        return DB::selectOne('SELECT statut_workflow AS s FROM activites WHERE id = ?', [$id])->s;
    }

    /** Proposition par le président du club N7-SEC (aissam.kabbaj) */
    private function proposer(array $modif = []): int
    {
        $jour = now()->addDays(30)->format('Y-m-d');

        return $this->activites->proposer($this->user('aissam.kabbaj@enset-media.ac.ma'), $modif + [
            'type_activite_id' => 2,
            'titre' => 'Conférence Cloud',
            'description' => 'Programme de la conférence',
            'objectif' => null,
            'date_debut' => "$jour 14:00:00",
            'date_fin' => "$jour 17:00:00",
            'nb_participants_estime' => 100,
            'budget_estime' => 500,
            'salle_id' => 1,
            'logistique' => '2 micros',
        ])['id'];
    }

    public function test_proposition_soumise_au_parrain_avec_demande_de_salle(): void
    {
        $id = $this->proposer();

        $this->assertSame('EN_ATTENTE_PARRAIN', $this->statut($id));
        $this->assertMatchesRegularExpression('/^ACT-\d{4}-\d{4}$/', DB::selectOne('SELECT code_demande AS c FROM activites WHERE id = ?', [$id])->c);
        $this->assertSame('DEMANDEE', DB::selectOne('SELECT statut AS s FROM reservations_salles WHERE activite_id = ?', [$id])->s);
    }

    public function test_capacite_insuffisante_refusee(): void
    {
        $this->expectException(RegleMetierException::class);
        $this->expectExceptionMessage('Capacité insuffisante');

        $this->proposer(['salle_id' => 3]); // 40 places pour 100 participants
    }

    public function test_workflow_complet_des_quatre_etapes(): void
    {
        $id = $this->proposer();

        $this->assertSame('VALIDEE_PARRAIN', $this->activites->decider($this->user('n.benmoussa@enset-media.ac.ma'), $id, Workflow::ETAPE_1, 'VALIDEE'));
        $this->assertSame('AVIS_ADE_ENVOYE', $this->activites->decider($this->user('ade.president@enset-media.ac.ma'), $id, Workflow::ETAPE_2, 'AVISE'));
        $this->assertSame('TRANSMISE_VICE_DIRECTEUR', $this->activites->decider($this->user('resp.parauniv@enset-media.ac.ma'), $id, Workflow::ETAPE_3, 'VALIDEE', null, 'BOITE-TEST'));

        $vd = $this->user('vd.vie.etudiante@enset-media.ac.ma');
        $reservation = (int) DB::selectOne('SELECT id FROM reservations_salles WHERE activite_id = ?', [$id])->id;

        // Le VD doit d'abord confirmer la salle
        try {
            $this->activites->decider($vd, $id, Workflow::ETAPE_4_VD, 'VALIDEE');
            $this->fail('La validation aurait dû être refusée tant que la salle est en attente.');
        } catch (RegleMetierException $e) {
            $this->assertStringContainsString('Confirmez', $e->getMessage());
        }

        $this->reservations->confirmer($vd, $reservation);
        $this->assertSame('TRANSMISE_VICE_DIRECTEUR', $this->activites->decider($vd, $id, Workflow::ETAPE_4_VD, 'VALIDEE'));
        $this->assertSame('VALIDEE_DEFINITIVE', $this->activites->decider($this->user('sg@enset-media.ac.ma'), $id, Workflow::ETAPE_4_SG, 'VALIDEE'));

        $this->assertSame(5, (int) DB::selectOne('SELECT COUNT(*) AS n FROM validations_activite WHERE activite_id = ?', [$id])->n);
    }

    public function test_ordre_des_etapes_et_habilitations(): void
    {
        $id = $this->proposer();

        // L'ADE ne peut pas sauter l'étape du parrain
        $this->expectException(RegleMetierException::class);
        $this->activites->decider($this->user('ade.president@enset-media.ac.ma'), $id, Workflow::ETAPE_2, 'AVISE');
    }

    public function test_parrain_d_un_autre_club_refuse(): void
    {
        $id = $this->proposer();

        $this->expectException(RegleMetierException::class);
        $this->expectExceptionMessage('habilité');
        $this->activites->decider($this->user('r.idrissi@enset-media.ac.ma'), $id, Workflow::ETAPE_1, 'VALIDEE');
    }

    public function test_conflit_de_salle_bloque_par_le_service_et_par_le_trigger(): void
    {
        // Le Hall (salle 4) est confirmé le 18/12/2026 pour l'ENSET Robotics Cup (données de test)
        $resa = DB::selectOne("SELECT date_debut, date_fin FROM reservations_salles WHERE salle_id = 4 AND statut = 'CONFIRMEE' ORDER BY id LIMIT 1");
        $this->assertNotEmpty($this->reservations->conflitsConfirmes(4, $resa->date_debut, $resa->date_fin));

        // Garantie SQL : un UPDATE direct qui crée un chevauchement est rejeté par le trigger de Mustapha
        DB::insert(
            "INSERT INTO reservations_salles (activite_id, salle_id, demandeur_id, date_debut, date_fin, statut)
             VALUES (3, 4, 9, ?, ?, 'DEMANDEE')",
            [$resa->date_debut, $resa->date_fin]
        );
        $id = (int) DB::getPdo()->lastInsertId();

        $this->expectException(QueryException::class);
        DB::update("UPDATE reservations_salles SET statut = 'CONFIRMEE' WHERE id = ?", [$id]);
    }

    public function test_refus_libere_les_salles(): void
    {
        $id = $this->proposer();
        $this->activites->decider($this->user('n.benmoussa@enset-media.ac.ma'), $id, Workflow::ETAPE_1, 'REFUSEE', 'Hors sujet');

        $this->assertSame('REFUSEE', $this->statut($id));
        $this->assertSame('ANNULEE', DB::selectOne('SELECT statut AS s FROM reservations_salles WHERE activite_id = ?', [$id])->s);
    }

    public function test_annulation_par_un_autre_club_refusee(): void
    {
        $id = $this->proposer();

        $this->expectException(RegleMetierException::class);
        $this->activites->annuler($this->user('abderrahim.fassi@enset-media.ac.ma'), $id, 'Test');
    }

    public function test_pages_du_module_affichent_les_donnees(): void
    {
        $this->proposer();

        $this->actingAs($this->user('n.benmoussa@enset-media.ac.ma'))
            ->get('/parrain/mon-club')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Parrain/MonClub')->has('demandes'));

        $this->actingAs($this->user('aissam.kabbaj@enset-media.ac.ma'))
            ->get('/president/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('President/Dashboard')->where('club.sigle', 'N7-SEC'));

        $this->actingAs($this->user('vd.vie.etudiante@enset-media.ac.ma'))
            ->get('/administration/salles')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Administration/Salles')->has('salles', 4));
    }

    public function test_decision_parrain_par_http_avec_message(): void
    {
        $id = $this->proposer();

        $this->actingAs($this->user('n.benmoussa@enset-media.ac.ma'))
            ->from('/parrain/mon-club')
            ->post("/parrain/activites/{$id}/decision", ['decision' => 'REFUSEE', 'commentaire' => ''])
            ->assertRedirect('/parrain/mon-club')
            ->assertSessionHas('error');

        $this->actingAs($this->user('n.benmoussa@enset-media.ac.ma'))
            ->from('/parrain/mon-club')
            ->post("/parrain/activites/{$id}/decision", ['decision' => 'VALIDEE'])
            ->assertSessionHas('success');

        $this->assertSame('VALIDEE_PARRAIN', $this->statut($id));
    }
}
