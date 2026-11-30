<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class AdminCategoryApiTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $admin = User::factory()->create();
        $admin->role = UserRole::Admin;
        $admin->save();

        Sanctum::actingAs($admin->refresh());

        return $admin;
    }

    public function test_guests_and_regular_users_cannot_mutate_categories(): void
    {
        $category = Category::create(['name' => 'Shoes', 'slug' => 'shoes']);

        $this
            ->postJson('/api/admin/categories', ['name' => 'Hats'])
            ->assertUnauthorized();
        $this
            ->putJson("/api/admin/categories/{$category->id}", [
                'name' => 'Boots',
            ])
            ->assertUnauthorized();
        $this
            ->deleteJson("/api/admin/categories/{$category->id}")
            ->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create()->refresh());

        $this
            ->postJson('/api/admin/categories', ['name' => 'Hats'])
            ->assertForbidden();
        $this
            ->putJson("/api/admin/categories/{$category->id}", [
                'name' => 'Boots',
            ])
            ->assertForbidden();
        $this
            ->deleteJson("/api/admin/categories/{$category->id}")
            ->assertForbidden();
    }

    public function test_admin_can_create_category_with_auto_generated_slug(): void
    {
        $this->actingAsAdmin();

        $this
            ->postJson('/api/admin/categories', [
                'name' => 'Winter Jackets',
            ])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Winter Jackets')
            ->assertJsonPath('data.slug', 'winter-jackets');

        $this->assertDatabaseHas('categories', [
            'name' => 'Winter Jackets',
            'slug' => 'winter-jackets',
        ]);
    }

    public function test_admin_cannot_create_case_insensitive_duplicate_category(): void
    {
        $this->actingAsAdmin();
        Category::create(['name' => 'Shoes', 'slug' => 'shoes']);

        $this
            ->postJson('/api/admin/categories', [
                'name' => 'shoes',
                'slug' => 'shoes-2',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_admin_can_update_category_and_ignore_own_unique_values(): void
    {
        $this->actingAsAdmin();
        $shoes = Category::create(['name' => 'Shoes', 'slug' => 'shoes']);
        Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);

        $this
            ->putJson("/api/admin/categories/{$shoes->id}", [
                'name' => 'Running Shoes',
                'slug' => 'shoes',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Running Shoes')
            ->assertJsonPath('data.slug', 'shoes');

        $this
            ->putJson("/api/admin/categories/{$shoes->id}", [
                'name' => 'hoodies',
                'slug' => 'hoodies',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'slug']);
    }

    public function test_admin_can_delete_empty_category_and_gets_409_when_products_exist(): void
    {
        $this->actingAsAdmin();
        $empty = Category::create(['name' => 'Hats', 'slug' => 'hats']);
        $used = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);

        Product::create([
            'category_id' => $used->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4900,
            'stock_quantity' => 5,
        ]);

        $this
            ->deleteJson("/api/admin/categories/{$empty->id}")
            ->assertNoContent();
        $this->assertDatabaseMissing('categories', ['id' => $empty->id]);

        $this
            ->deleteJson("/api/admin/categories/{$used->id}")
            ->assertConflict();
        $this->assertDatabaseHas('categories', ['id' => $used->id]);
    }
}
