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

final class AdminProductApiTest extends TestCase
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

    public function test_guests_and_regular_users_cannot_access_admin_products(): void
    {
        $this->getJson('/api/admin/products')->assertUnauthorized();
        $this->postJson('/api/admin/products', [])->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create()->refresh());

        $this->getJson('/api/admin/products')->assertForbidden();
        $this->postJson('/api/admin/products', [])->assertForbidden();
    }

    public function test_admin_index_includes_inactive_draft_products(): void
    {
        $this->actingAsAdmin();
        $category = Category::create([
            'name' => 'Hoodies',
            'slug' => 'hoodies',
        ]);

        Product::create([
            'category_id' => $category->id,
            'name' => 'Active Hoodie',
            'slug' => 'active-hoodie',
            'price_cents' => 4900,
            'stock_quantity' => 5,
            'is_active' => true,
        ]);
        Product::create([
            'category_id' => $category->id,
            'name' => 'Draft Hoodie',
            'slug' => 'draft-hoodie',
            'price_cents' => 5900,
            'stock_quantity' => 0,
            'is_active' => false,
        ]);

        $this
            ->getJson('/api/admin/products')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_admin_can_create_update_and_delete_product(): void
    {
        $this->actingAsAdmin();
        $category = Category::create([
            'name' => 'Hoodies',
            'slug' => 'hoodies',
        ]);

        $createResponse = $this->postJson('/api/admin/products', [
            'category_id' => $category->id,
            'name' => 'Cotton Hoodie',
            'description' => 'Heavyweight fleece.',
            'price_cents' => 4900,
            'stock_quantity' => 12,
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('data.slug', 'cotton-hoodie')
            ->assertJsonPath('data.is_active', true)
            ->assertJsonPath('data.category.id', $category->id);

        $productId = $createResponse->json('data.id');

        $this
            ->putJson("/api/admin/products/{$productId}", [
                'category_id' => $category->id,
                'name' => 'Cotton Hoodie v2',
                'price_cents' => 5500,
                'stock_quantity' => 8,
                'is_active' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Cotton Hoodie v2')
            ->assertJsonPath('data.slug', 'cotton-hoodie-v2')
            ->assertJsonPath('data.is_active', false);

        $this
            ->deleteJson("/api/admin/products/{$productId}")
            ->assertNoContent();

        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_admin_product_validation_rejects_missing_category_and_negative_price(): void
    {
        $this->actingAsAdmin();

        $this
            ->postJson('/api/admin/products', [
                'category_id' => 99_999,
                'name' => 'Bad Product',
                'price_cents' => -10,
                'stock_quantity' => -1,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'category_id',
                'price_cents',
                'stock_quantity',
            ]);
    }
}
