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
    public function getCart(User $user): Cart
    {
        return Cart::firstOrCreate(['user_id' => $user->id])
            ->load('items.product.category');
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

        if ($newQuantity > $product->stock_quantity) {
            throw ValidationException::withMessages([
                'quantity' => [
                    "Only {$product->stock_quantity} left in stock.",
                ],
            ]);
        }

        CartItem::updateOrCreate(
            ['cart_id' => $cart->id, 'product_id' => $product->id],
            ['quantity' => $newQuantity],
        );

        return $cart->load('items.product.category');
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

        if ($data->quantity > $product->stock_quantity) {
            throw ValidationException::withMessages([
                'quantity' => [
                    "Only {$product->stock_quantity} left in stock.",
                ],
            ]);
        }

        $cartItem->update(['quantity' => $data->quantity]);

        return $cartItem->cart->load('items.product.category');
    }

    public function removeItem(CartItem $cartItem): Cart
    {
        $cart = $cartItem->cart;
        $cartItem->delete();

        return $cart->load('items.product.category');
    }
}
