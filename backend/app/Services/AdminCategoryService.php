<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\CategoryData;
use App\Models\Category;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

final class AdminCategoryService
{
    public function create(CategoryData $data): Category
    {
        return Category::create([
            'name' => $data->name,
            'slug' => $data->slug,
        ]);
    }

    public function update(Category $category, CategoryData $data): Category
    {
        $category->update([
            'name' => $data->name,
            'slug' => $data->slug,
        ]);

        return $category->refresh();
    }

    public function delete(Category $category): void
    {
        if ($category->products()->exists()) {
            throw new ConflictHttpException(
                'Cannot delete category with existing products.',
            );
        }

        $category->delete();
    }
}
