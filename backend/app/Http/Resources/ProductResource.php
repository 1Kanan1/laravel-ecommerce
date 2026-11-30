<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Product */
final class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'url_slug' => $this->urlSlug(),
            'description' => $this->description,
            'price_cents' => $this->price_cents,
            'stock_quantity' => $this->stock_quantity,
            'image_url' => $this->image_url,
            'is_active' => $this->is_active,
            'category' => new CategoryResource($this->whenLoaded(
                'category',
            )),
            'created_at' => $this->created_at,
        ];
    }
}
