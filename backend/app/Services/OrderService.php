<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class OrderService
{
    /** @return LengthAwarePaginator<int, Order> */
    public function listForUser(
        User $user,
        int $perPage = 15,
    ): LengthAwarePaginator {
        return Order::query()
            ->where('user_id', $user->id)
            ->with('items')
            ->orderByDesc('id')
            ->paginate(perPage: $perPage);
    }

    public function checkout(User $user): Order
    {
        return DB::transaction(function () use ($user): Order {
            $cart = $this->lockCart($user);
            $cartItems = $this->loadNonEmptyCartItems($cart);
            $products = $this->lockProducts($cartItems);
            $lines = $this->validateLines($cartItems, $products);
            $order = $this->createOrderWithItems($user, $lines);

            $cart->items()->delete();

            return $order->load('items');
        });
    }

    private function lockCart(User $user): Cart
    {
        $cart = Cart::query()
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->first();

        if (! $cart instanceof Cart) {
            throw ValidationException::withMessages([
                'cart' => ['Your cart is empty.'],
            ]);
        }

        return $cart;
    }

    /** @return Collection<int, CartItem> */
    private function loadNonEmptyCartItems(Cart $cart): Collection
    {
        $items = $cart->items()->orderBy('product_id')->get();

        if ($items->isEmpty()) {
            throw ValidationException::withMessages([
                'cart' => ['Your cart is empty.'],
            ]);
        }

        return $items;
    }

    /**
     * Lock products in ascending ID order to prevent overselling and deadlocks.
     *
     * @param Collection<int, CartItem> $cartItems
     * @return Collection<int, Product>
     */
    private function lockProducts(Collection $cartItems): Collection
    {
        $productIds = $cartItems->pluck('product_id')->all();

        return Product::query()
            ->whereIn('id', $productIds)
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');
    }

    /**
     * @param Collection<int, CartItem> $cartItems
     * @param Collection<int, Product> $products
     * @return list<array{product: Product, quantity: int}>
     */
    private function validateLines(
        Collection $cartItems,
        Collection $products,
    ): array {
        $lines = [];

        foreach ($cartItems as $item) {
            $product = $products->get($item->product_id);

            if (! $product instanceof Product || ! $product->is_active) {
                throw ValidationException::withMessages([
                    'cart' => [
                        'One or more items in your cart are no longer available.',
                    ],
                ]);
            }

            if ($product->stock_quantity < $item->quantity) {
                throw ValidationException::withMessages([
                    'cart' => ["Not enough stock for {$product->name}."],
                ]);
            }

            $lines[] = [
                'product' => $product,
                'quantity' => $item->quantity,
            ];
        }

        return $lines;
    }

    /**
     * @param list<array{product: Product, quantity: int}> $lines
     */
    private function createOrderWithItems(User $user, array $lines): Order
    {
        $totalCents = array_sum(array_map(
            static fn (array $line): int => (
                $line['product']->price_cents * $line['quantity']
            ),
            $lines,
        ));

        $order = Order::create([
            'user_id' => $user->id,
            'status' => OrderStatus::Paid,
            'total_cents' => $totalCents,
        ]);

        foreach ($lines as $line) {
            $product = $line['product'];
            $quantity = $line['quantity'];

            $product->decrement('stock_quantity', $quantity);

            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price_cents' => $product->price_cents,
                'quantity' => $quantity,
            ]);
        }

        return $order;
    }
}
