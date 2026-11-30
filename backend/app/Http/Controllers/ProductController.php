<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\ListProductRequest;
use App\Http\Resources\ProductResource;
use App\Services\CatalogService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ProductController extends Controller
{
    public function index(
        ListProductRequest $request,
        CatalogService $catalog,
    ): AnonymousResourceCollection {
        return ProductResource::collection(
            $catalog->listProducts($request->toDto()),
        );
    }

    public function show(
        string $productSlug,
        CatalogService $catalog,
    ): ProductResource {
        return new ProductResource(
            $catalog->findActiveProductByUrlSlug($productSlug),
        );
    }
}
