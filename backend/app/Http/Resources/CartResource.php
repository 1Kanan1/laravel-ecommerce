<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Cart;
use App\Models\CartItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Cart */
final class CartResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $items = $this->items;

        return [
            'id' => $this->id,
            'items' => CartItemResource::collection($this->whenLoaded('items')),
            'total_items' => (int) $items->sum('quantity'),
            'subtotal_cents' => (int) $items->sum(
                static fn (CartItem $item): int => (
                    $item->quantity * $item->product->price_cents
                ),
            ),
        ];
    }
}
