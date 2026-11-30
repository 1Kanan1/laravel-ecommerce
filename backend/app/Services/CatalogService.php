<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\ProductFilterData;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Pagination\LengthAwarePaginator;

final class CatalogService
{
    /** @return Collection<int, Category> */
    public function listCategories(): Collection
    {
        return Category::query()
            ->withCount([
                'products' => static fn (Builder $query) => $query->where(
                    'is_active',
                    true,
                ),
            ])
            ->orderBy('name')
            ->get();
    }

    /** @return LengthAwarePaginator<int, Product> */
    public function listProducts(
        ProductFilterData $filters,
    ): LengthAwarePaginator {
        return Product::query()
            ->with('category')
            ->where('is_active', true)
            ->when(
                $filters->categorySlug,
                static fn (Builder $query, string $slug) => $query->whereHas(
                    'category',
                    static fn (Builder $categoryQuery) => $categoryQuery->where(
                        'slug',
                        $slug,
                    ),
                ),
            )
            ->when(
                $filters->search,
                static fn (Builder $query, string $term) => $query->whereRaw(
                    'LOWER(name) LIKE ?',
                    ['%'.mb_strtolower($term).'%'],
                ),
            )
            ->orderByDesc('id')
            ->paginate(perPage: $filters->perPage);
    }

    public function findActiveProductByUrlSlug(string $productSlug): Product
    {
        if (preg_match('/^(\d+)--.+$/', $productSlug, $matches) !== 1) {
            throw new ModelNotFoundException;
        }

        return Product::query()
            ->with('category')
            ->where('is_active', true)
            ->findOrFail((int) $matches[1]);
    }
}
