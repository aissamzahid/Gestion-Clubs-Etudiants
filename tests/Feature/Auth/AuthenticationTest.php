<?php

namespace Tests\Feature\Auth;

use App\Models\JournalAudit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_using_the_login_screen(): void
    {
        $user = User::factory()->create([
            'derniere_connexion' => null,
        ]);

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));

        $user->refresh();
        $this->assertNotNull($user->derniere_connexion);
        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $user->id,
            'action' => 'CONNEXION_REUSSIE',
        ]);
    }

    public function test_users_can_not_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $user->id,
            'action' => 'CONNEXION_ECHOUEE',
        ]);
    }

    public function test_inactive_users_can_not_authenticate(): void
    {
        $user = User::factory()->inactive()->create();

        $response = $this->from('/login')->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $user->id,
            'action' => 'CONNEXION_BLOQUEE_INACTIF',
        ]);
    }

    public function test_users_can_logout_and_audit_log_is_recorded(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
        $this->assertTrue(
            JournalAudit::where('utilisateur_id', $user->id)
                ->where('action', 'DECONNEXION')
                ->exists()
        );
    }
}
