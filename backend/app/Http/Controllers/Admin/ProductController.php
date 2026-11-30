<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\AdminProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

final class ProductController extends Controller
{
    public function index(
        AdminProductService $service,
    ): AnonymousResourceCollection {
        return ProductResource::collection($service->list());
    }

    public function store(
        SaveProductRequest $request,
        AdminProductService $service,
    ): JsonResponse {
        $product = $service->create($request->toDto());

        return new ProductResource($product)
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        SaveProductRequest $request,
        Product $product,
        AdminProductService $service,
    ): ProductResource {
        $updated = $service->update($product, $request->toDto());

        return new ProductResource($updated);
    }

    public function destroy(
        Product $product,
        AdminProductService $service,
    ): Response {
        $service->delete($product);

        return response()->noContent();
    }
}
