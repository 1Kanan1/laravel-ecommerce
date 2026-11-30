<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\ProductData;
use App\Models\Product;
use Illuminate\Pagination\LengthAwarePaginator;

final class AdminProductService
{
    /** @return LengthAwarePaginator<int, Product> */
    public function list(int $perPage = 20): LengthAwarePaginator
    {
        return Product::query()
            ->with('category')
            ->orderByDesc('id')
            ->paginate(perPage: $perPage);
    }

    public function create(ProductData $data): Product
    {
        return Product::create([
            'category_id' => $data->categoryId,
            'name' => $data->name,
            'slug' => $data->slug,
            'description' => $data->description,
            'price_cents' => $data->priceCents,
            'stock_quantity' => $data->stockQuantity,
            'image_url' => $data->imageUrl,
            'is_active' => $data->isActive,
        ])->refresh()->load('category');
    }

    public function update(Product $product, ProductData $data): Product
    {
        $product->update([
            'category_id' => $data->categoryId,
            'name' => $data->name,
            'slug' => $data->slug,
            'description' => $data->description,
            'price_cents' => $data->priceCents,
            'stock_quantity' => $data->stockQuantity,
            'image_url' => $data->imageUrl,
            'is_active' => $data->isActive,
        ]);

        return $product->refresh()->load('category');
    }

    public function delete(Product $product): void
    {
        $product->delete();
    }
}
