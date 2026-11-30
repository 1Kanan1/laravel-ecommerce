<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\AddCartItemData;
use App\DTOs\UpdateCartItemData;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Validation\ValidationException;

final class CartService
{
    private const array CART_RELATIONS = ['items.product.category'];

    public function getCart(User $user): Cart
    {
        return Cart::firstOrCreate(['user_id' => $user->id])
            ->load(self::CART_RELATIONS);
    }

    public function addItem(User $user, AddCartItemData $data): Cart
    {
        $product = Product::query()
            ->where('is_active', true)
            ->find($data->productId);

        if (! $product instanceof Product) {
            throw ValidationException::withMessages([
                'product_id' => ['This product is not available.'],
            ]);
        }

        $cart = Cart::firstOrCreate(['user_id' => $user->id]);
        $existing = CartItem::query()
            ->where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->first();

        $newQuantity = ($existing->quantity ?? 0) + $data->quantity;
        $this->ensureSufficientStock($product, $newQuantity);

        CartItem::updateOrCreate(
            ['cart_id' => $cart->id, 'product_id' => $product->id],
            ['quantity' => $newQuantity],
        );

        return $cart->load(self::CART_RELATIONS);
    }

    public function updateItem(
        CartItem $cartItem,
        UpdateCartItemData $data,
    ): Cart {
        $product = $cartItem->product;

        if (! $product->is_active) {
            throw ValidationException::withMessages([
                'product' => ['This product is no longer available.'],
            ]);
        }

        $this->ensureSufficientStock($product, $data->quantity);

        $cartItem->update(['quantity' => $data->quantity]);

        return $cartItem->cart->load(self::CART_RELATIONS);
    }

    public function removeItem(CartItem $cartItem): Cart
    {
        $cart = $cartItem->cart;
        $cartItem->delete();

        return $cart->load(self::CART_RELATIONS);
    }

    private function ensureSufficientStock(
        Product $product,
        int $quantity,
    ): void {
        if ($quantity > $product->stock_quantity) {
            throw ValidationException::withMessages([
                'quantity' => [
                    "Only {$product->stock_quantity} left in stock.",
                ],
            ]);
        }
    }
}
