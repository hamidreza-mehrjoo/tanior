<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomerAuthTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'first_name' => 'سارا',
            'last_name' => 'احمدی',
            'mobile' => '09121234567',
            'email' => 'sara@example.com',
            'password' => 'secret-1234',
            'password_confirmation' => 'secret-1234',
        ], $overrides);
    }

    public function test_a_visitor_can_register_as_a_customer(): void
    {
        $response = $this->postJson('/api/v1/auth/register', $this->payload());

        $response->assertCreated()
            ->assertJsonPath('data.username', '09121234567')
            ->assertJsonPath('data.role', 'customer');

        $this->assertDatabaseHas('users', [
            'username' => '09121234567',
            'mobile' => '09121234567',
            'role' => 'customer',
        ]);

        $this->assertAuthenticated();
    }

    public function test_registration_ignores_a_sent_username_and_uses_the_mobile_number(): void
    {
        $this->postJson('/api/v1/auth/register', $this->payload(['username' => 'sara.ahmadi']))
            ->assertCreated()
            ->assertJsonPath('data.username', '09121234567');
    }

    public function test_registration_rejects_a_duplicate_mobile(): void
    {
        User::factory()->create(['username' => '09121234567', 'mobile' => '09121234567']);

        $this->postJson('/api/v1/auth/register', $this->payload())
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['mobile']);
    }

    public function test_an_inactive_customer_cannot_log_in(): void
    {
        User::factory()->create([
            'username' => '09121234567',
            'mobile' => '09121234567',
            'password' => 'secret-1234',
            'is_active' => false,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'username' => '09121234567',
            'password' => 'secret-1234',
        ])->assertUnprocessable()->assertJsonValidationErrors(['username']);

        $this->assertGuest();
    }

    public function test_a_customer_can_log_in_with_username_and_password(): void
    {
        $user = User::factory()->create(['username' => 'reza', 'password' => 'secret-1234']);

        $this->postJson('/api/v1/auth/login', [
            'username' => 'reza',
            'password' => 'secret-1234',
        ])->assertOk()->assertJsonPath('data.id', $user->id);

        $this->assertAuthenticatedAs($user);

        $this->getJson('/api/v1/auth/user')->assertOk()->assertJsonPath('data.username', 'reza');
    }

    public function test_login_fails_with_a_wrong_password(): void
    {
        User::factory()->create(['username' => 'reza', 'password' => 'secret-1234']);

        $this->postJson('/api/v1/auth/login', [
            'username' => 'reza',
            'password' => 'wrong-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['username']);

        $this->assertGuest();
    }

    public function test_a_customer_can_update_profile_and_password(): void
    {
        $user = User::factory()->create(['password' => 'secret-1234']);

        $this->actingAs($user)->putJson('/api/v1/profile', [
            'first_name' => 'مینا',
            'last_name' => 'کریمی',
            'mobile' => '09121112233',
            'email' => null,
        ])->assertOk()->assertJsonPath('data.full_name', 'مینا کریمی');

        $this->actingAs($user)->putJson('/api/v1/profile/password', [
            'current_password' => 'secret-1234',
            'password' => 'new-secret-1234',
            'password_confirmation' => 'new-secret-1234',
        ])->assertOk();

        $this->assertTrue(password_verify('new-secret-1234', $user->fresh()->password));
    }

    public function test_a_customer_can_log_out(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/v1/auth/logout')->assertOk();

        $this->assertGuest('web');
        $this->assertNull(session('login_web_'.sha1('Illuminate\\Auth\\SessionGuard')));
    }
}
