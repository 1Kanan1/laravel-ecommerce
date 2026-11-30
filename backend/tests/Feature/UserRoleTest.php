<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserRoleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic feature test example.
     */
    public function test_new_user_defaults_to_user_role(): void
    {
        $user = User::factory()->create()->refresh();

        static::assertSame(UserRole::User, $user->role);
        static::assertFalse($user->isAdmin());
    }

    public function test_user_can_be_assigned_admin_role(): void
    {
        $user = User::factory()->create();

        $user->role = UserRole::Admin;
        $user->save();

        static::assertTrue($user->refresh()->isAdmin());
    }
}
