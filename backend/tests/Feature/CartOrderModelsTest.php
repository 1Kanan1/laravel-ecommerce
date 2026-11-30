<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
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
        $category = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);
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
}
