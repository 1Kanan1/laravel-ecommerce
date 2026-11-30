<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartOrderModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_duplicate_cart_item_for_same_product_is_rejected(): void
    {
        $user = User::factory()->create();
        $category = Category::create([
            'name' => 'Hoodies',
            'slug' => 'hoodies',
        ]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4900,
            'stock_quantity' => 10,
        ]);

        $cart = Cart::create(['user_id' => $user->id]);

        $item = CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        static::assertTrue($user->cart->is($cart));
        static::assertCount(1, $cart->items);
        static::assertTrue($item->product->is($product));

        $this->expectException(UniqueConstraintViolationException::class);

        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => 1,
        ]);
    }

    public function test_user_cannot_have_two_carts(): void
    {
        $user = User::factory()->create();
        Cart::create(['user_id' => $user->id]);

        $this->expectException(UniqueConstraintViolationException::class);

        Cart::create(['user_id' => $user->id]);
    }

    public function test_order_item_preserves_snapshot_after_product_edit_and_delete(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Shoes', 'slug' => 'shoes']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Canvas Sneaker',
            'slug' => 'canvas-sneaker',
            'price_cents' => 7500,
            'stock_quantity' => 5,
        ]);

        $order = Order::create([
            'user_id' => $user->id,
            'status' => OrderStatus::Paid,
            'total_cents' => 15_000,
        ]);

        $orderItem = OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price_cents' => $product->price_cents,
            'quantity' => 2,
        ]);

        $product->update([
            'name' => 'Canvas Sneaker v2',
            'price_cents' => 9900,
        ]);

        $orderItem->refresh();
        static::assertSame('Canvas Sneaker', $orderItem->product_name);
        static::assertSame(7500, $orderItem->unit_price_cents);
        static::assertTrue($order->items->first()->is($orderItem));

        $product->delete();

        $orderItem->refresh();
        static::assertNull($orderItem->product_id);
        static::assertSame('Canvas Sneaker', $orderItem->product_name);
        static::assertSame(7500, $orderItem->unit_price_cents);
    }

    public function test_database_seeder_is_idempotent(): void
    {
        $this->seed();
        $this->seed();

        static::assertSame(2, User::count());
        static::assertSame(3, Category::count());
        static::assertSame(6, Product::count());
        static::assertSame(
            UserRole::Admin,
            User::query()->where('email', 'admin@shop.test')->first()->role,
        );
    }
}
