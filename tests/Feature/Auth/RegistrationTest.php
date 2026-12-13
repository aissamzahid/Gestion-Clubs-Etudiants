<?php

namespace Tests\Feature\Auth;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register_with_default_etudiant_role(): void
    {
        $response = $this->post('/register', [
            'prenom' => 'Abdessamad',
            'nom' => 'Karkouri',
            'telephone' => '0661223344',
            'email' => 'abdessamad@enset-media.ac.ma',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));

        $user = User::where('email', 'abdessamad@enset-media.ac.ma')->firstOrFail();
        $this->assertSame('Abdessamad', $user->prenom);
        $this->assertSame('Karkouri', $user->nom);
        $this->assertSame(Role::ETUDIANT, $user->role_code);
        $this->assertTrue($user->est_actif);
        $this->assertTrue(Hash::check('password123', $user->mot_de_passe));

        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $user->id,
            'action' => 'INSCRIPTION',
        ]);
        $this->assertDatabaseHas('notifications', [
            'utilisateur_id' => $user->id,
        ]);
    }
}
