<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->get('/profile');

        $response->assertOk();
    }

    public function test_profile_information_can_be_updated(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'prenom' => 'Abdessamad',
                'nom' => 'Karkouri',
                'telephone' => '0661000011',
                'email' => 'test@example.com',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $user->refresh();

        $this->assertSame('Abdessamad Karkouri', $user->name);
        $this->assertSame('0661000011', $user->telephone);
        $this->assertSame('test@example.com', $user->email);
        $this->assertNull($user->email_verified_at);
        $this->assertDatabaseHas('journal_audit', [
            'utilisateur_id' => $user->id,
            'action' => 'PROFIL_MODIFIE',
        ]);
    }

    public function test_email_verification_status_is_unchanged_when_the_email_address_is_unchanged(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'name' => 'Test User',
                'email' => $user->email,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $this->assertNotNull($user->refresh()->email_verified_at);
    }

    #[DataProvider('rolesAdministratifs')]
    public function test_administrative_accounts_can_edit_their_profile_except_the_email(string $roleCode): void
    {
        $role = Role::create(['code' => $roleCode, 'libelle' => $roleCode]);
        $user = User::factory()->create(['role_id' => $role->id]);
        $emailInitial = $user->email;

        $this->actingAs($user)->get('/profile')->assertInertia(
            fn (AssertableInertia $page) => $page->component('Profile/Edit')->where('canEditOwnEmail', false)
        );

        $this->patch('/profile', ['name' => 'Service Test', 'email' => 'autre@example.com'])
            ->assertSessionHasErrors('email');
        $this->assertSame($emailInitial, $user->refresh()->email);

        $this->patch('/profile', ['name' => 'Service Test', 'telephone' => '0661000098'])
            ->assertSessionHasNoErrors()->assertRedirect('/profile');
        $this->assertSame('0661000098', $user->refresh()->telephone);
        $this->assertSame($emailInitial, $user->email);
        $this->assertNotNull($user->email_verified_at);
    }

    public static function rolesAdministratifs(): array
    {
        return [
            [Role::ADMIN],
            [Role::RESPONSABLE_VIE_ESTUDIANTINE],
            [Role::VICE_DIRECTEUR],
            [Role::SECRETAIRE_GENERALE],
        ];
    }

    public function test_user_can_delete_their_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->delete('/profile', [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/');

        $this->assertGuest();
        $this->assertNull($user->fresh());
    }

    public function test_correct_password_must_be_provided_to_delete_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from('/profile')
            ->delete('/profile', [
                'password' => 'wrong-password',
            ]);

        $response
            ->assertSessionHasErrors('password')
            ->assertRedirect('/profile');

        $this->assertNotNull($user->fresh());
    }
}
