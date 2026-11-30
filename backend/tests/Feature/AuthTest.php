<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_cannot_escalate_role(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'admin',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.name', 'Jane Doe')
            ->assertJsonPath('data.email', 'jane@example.com')
            ->assertJsonPath('data.role', 'user');

        $user = User::query()
            ->where('email', 'jane@example.com')
            ->firstOrFail();
        static::assertSame(UserRole::User, $user->role);

        Auth::forgetGuards();

        $this
            ->withHeader('Referer', 'http://localhost:5173')
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'jane@example.com');
    }

    public function test_register_validates_duplicate_email_and_password_confirmation(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this
            ->postJson('/api/auth/register', [
                'name' => 'Jane',
                'email' => 'taken@example.com',
                'password' => 'secret123',
                'password_confirmation' => 'mismatch',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_user_can_login_and_fetch_me(): void
    {
        $user = User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'secret123',
        ]);

        $this
            ->postJson('/api/auth/login', [
                'email' => 'buyer@example.com',
                'password' => 'secret123',
            ])
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.role', 'user');

        $this
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'secret123',
        ]);

        $this
            ->postJson('/api/auth/login', [
                'email' => 'buyer@example.com',
                'password' => 'wrong-pass',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_authenticated_user_can_logout(): void
    {
        $user = User::factory()->create(['password' => 'secret123']);

        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'secret123',
        ])->assertOk();

        $this->postJson('/api/auth/logout')->assertNoContent();
        $this->assertGuest('web');
    }

    public function test_guest_cannot_access_me(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_ensure_admin_middleware_enforces_admin_role(): void
    {
        Route::get('/api/_test-admin', static fn () => response()->json([
            'ok' => true,
        ]))
            ->middleware(['auth:sanctum', 'admin']);

        $this->getJson('/api/_test-admin')->assertUnauthorized();

        $regularUser = User::factory()->create()->refresh();
        Sanctum::actingAs($regularUser);
        $this->getJson('/api/_test-admin')->assertForbidden();

        $admin = User::factory()->create();
        $admin->role = UserRole::Admin;
        $admin->save();

        Sanctum::actingAs($admin->refresh());
        $this
            ->getJson('/api/_test-admin')
            ->assertOk()
            ->assertJsonPath('ok', true);
    }
}
