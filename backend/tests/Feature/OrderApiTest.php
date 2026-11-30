<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

final class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    private function createProduct(
        string $name,
        int $priceCents,
        int $stockQuantity,
        bool $isActive = true,
    ): Product {
        $category = Category::firstOrCreate(
            ['slug' => 'hoodies'],
            ['name' => 'Hoodies'],
        );

        return Product::create([
            'category_id' => $category->id,
            'name' => $name,
            'slug' => strtolower(str_replace(' ', '-', $name)),
            'price_cents' => $priceCents,
            'stock_quantity' => $stockQuantity,
            'is_active' => $isActive,
        ]);
    }

    public function test_guest_cannot_access_orders(): void
    {
        $this->getJson('/api/orders')->assertUnauthorized();
        $this->postJson('/api/orders')->assertUnauthorized();
    }

    public function test_checkout_rejects_empty_cart(): void
    {
        Sanctum::actingAs(User::factory()->create()->refresh());

        $this
            ->postJson('/api/orders')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cart']);
    }

    public function test_checkout_creates_order_snapshot_decrements_stock_and_clears_cart(): void
    {
        $user = User::factory()->create()->refresh();
        Sanctum::actingAs($user);

        $hoodie = $this->createProduct('Cotton Hoodie', 4900, 10);
        $beanie = $this->createProduct('Merino Beanie', 2800, 5);

        $cart = Cart::create(['user_id' => $user->id]);
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $hoodie->id,
            'quantity' => 2,
        ]);
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $beanie->id,
            'quantity' => 1,
        ]);

        $response = $this->postJson('/api/orders');

        $response
            ->assertCreated()
            ->assertJsonPath('data.status', OrderStatus::Paid->value)
            ->assertJsonPath('data.total_cents', 12_600)
            ->assertJsonCount(2, 'data.items');

        static::assertSame(8, $hoodie->refresh()->stock_quantity);
        static::assertSame(4, $beanie->refresh()->stock_quantity);
        static::assertSame(0, $cart->items()->count());

        $hoodie->update(['name' => 'Renamed Hoodie', 'price_cents' => 9900]);

        $orderId = $response->json('data.id');
        $this
            ->getJson("/api/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.total_cents', 12_600)
            ->assertJsonPath('data.items.0.product_name', 'Cotton Hoodie')
            ->assertJsonPath('data.items.0.unit_price_cents', 4900);
    }

    public function test_checkout_rolls_back_completely_when_any_item_lacks_stock(): void
    {
        $user = User::factory()->create()->refresh();
        Sanctum::actingAs($user);

        $inStock = $this->createProduct('Cotton Hoodie', 4900, 10);
        $lowStock = $this->createProduct('Limited Sneaker', 7500, 1);

        $cart = Cart::create(['user_id' => $user->id]);
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $inStock->id,
            'quantity' => 2,
        ]);
        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $lowStock->id,
            'quantity' => 3,
        ]);

        $this
            ->postJson('/api/orders')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cart']);

        static::assertSame(0, Order::count());
        static::assertSame(10, $inStock->refresh()->stock_quantity);
        static::assertSame(1, $lowStock->refresh()->stock_quantity);
        static::assertSame(2, $cart->items()->count());
    }

    public function test_order_policy_restricts_viewing_to_owner_and_admins(): void
    {
        $owner = User::factory()->create()->refresh();
        $other = User::factory()->create()->refresh();
        $admin = User::factory()->create();
        $admin->role = UserRole::Admin;
        $admin->save();

        $order = Order::create([
            'user_id' => $owner->id,
            'status' => OrderStatus::Paid,
            'total_cents' => 4900,
        ]);

        Sanctum::actingAs($owner);
        $this
            ->getJson('/api/orders')
            ->assertOk()
            ->assertJsonCount(1, 'data');
        $this->getJson("/api/orders/{$order->id}")->assertOk();

        Sanctum::actingAs($other);
        $this
            ->getJson('/api/orders')
            ->assertOk()
            ->assertJsonCount(0, 'data');
        $this->getJson("/api/orders/{$order->id}")->assertForbidden();

        Sanctum::actingAs($admin->refresh());
        $this->getJson("/api/orders/{$order->id}")->assertOk();
    }
}
