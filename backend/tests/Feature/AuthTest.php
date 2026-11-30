<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_ensure_admin_middleware_enforces_admin_role(): void
    {
        Route::get('/api/_test-admin', static fn () => response()->json([
            'ok' => true,
        ]))->middleware(['auth:sanctum', 'admin']);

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
