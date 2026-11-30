<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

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
}
