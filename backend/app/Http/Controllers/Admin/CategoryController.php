<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\AdminCategoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

final class CategoryController extends Controller
{
    public function store(
        SaveCategoryRequest $request,
        AdminCategoryService $service,
    ): JsonResponse {
        $category = $service->create($request->toDto());

        return new CategoryResource($category)
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        SaveCategoryRequest $request,
        Category $category,
        AdminCategoryService $service,
    ): CategoryResource {
        $updated = $service->update($category, $request->toDto());

        return new CategoryResource($updated);
    }

    public function destroy(
        Category $category,
        AdminCategoryService $service,
    ): Response {
        $service->delete($category);

        return response()->noContent();
    }
}
