<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class CartApiTest extends TestCase
{
    use RefreshDatabase;

    private function createProduct(
        int $priceCents = 4900,
        int $stockQuantity = 10,
        bool $isActive = true,
    ): Product {
        $category = Category::firstOrCreate(
            ['slug' => 'hoodies'],
            ['name' => 'Hoodies'],
        );

        return Product::create([
            'category_id' => $category->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price_cents' => $priceCents,
            'stock_quantity' => $stockQuantity,
            'is_active' => $isActive,
        ]);
    }

    public function test_guest_cannot_access_cart(): void
    {
        $this->getJson('/api/cart')->assertUnauthorized();
        $this->postJson('/api/cart/items', [])->assertUnauthorized();
    }

    public function test_user_can_add_increment_update_and_remove_cart_items(): void
    {
        $user = User::factory()->create()->refresh();
        Sanctum::actingAs($user);

        $product = $this->createProduct(priceCents: 4900, stockQuantity: 10);

        $this
            ->getJson('/api/cart')
            ->assertOk()
            ->assertJsonPath('data.total_items', 0)
            ->assertJsonPath('data.subtotal_cents', 0)
            ->assertJsonCount(0, 'data.items');

        $this
            ->postJson('/api/cart/items', [
                'product_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertOk()
            ->assertJsonPath('data.total_items', 2)
            ->assertJsonPath('data.subtotal_cents', 9800)
            ->assertJsonPath('data.items.0.line_total_cents', 9800)
            ->assertJsonPath('data.items.0.product.category.slug', 'hoodies');

        $addAgain = $this->postJson('/api/cart/items', [
            'product_id' => $product->id,
            'quantity' => 3,
        ]);

        $addAgain
            ->assertOk()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.total_items', 5)
            ->assertJsonPath('data.subtotal_cents', 24_500);

        $cartItemId = $addAgain->json('data.items.0.id');

        $this
            ->patchJson("/api/cart/items/{$cartItemId}", ['quantity' => 1])
            ->assertOk()
            ->assertJsonPath('data.total_items', 1)
            ->assertJsonPath('data.subtotal_cents', 4900);

        $this
            ->deleteJson("/api/cart/items/{$cartItemId}")
            ->assertOk()
            ->assertJsonCount(0, 'data.items')
            ->assertJsonPath('data.total_items', 0)
            ->assertJsonPath('data.subtotal_cents', 0);
    }

    public function test_cart_rejects_inactive_product_and_quantity_exceeding_stock(): void
    {
        $user = User::factory()->create()->refresh();
        Sanctum::actingAs($user);

        $inactive = $this->createProduct(stockQuantity: 5, isActive: false);
        $limited = $this->createProduct(stockQuantity: 3);

        $this
            ->postJson('/api/cart/items', [
                'product_id' => $inactive->id,
                'quantity' => 1,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['product_id']);

        $this
            ->postJson('/api/cart/items', [
                'product_id' => $limited->id,
                'quantity' => 4,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['quantity']);
    }

    public function test_user_cannot_modify_or_delete_another_users_cart_item(): void
    {
        $owner = User::factory()->create()->refresh();
        $intruder = User::factory()->create()->refresh();
        $product = $this->createProduct();

        $cart = Cart::create(['user_id' => $owner->id]);
        $item = CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        Sanctum::actingAs($intruder);

        $this
            ->patchJson("/api/cart/items/{$item->id}", ['quantity' => 1])
            ->assertForbidden();

        $this
            ->deleteJson("/api/cart/items/{$item->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('cart_items', [
            'id' => $item->id,
            'quantity' => 2,
        ]);
    }
}
