<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Services\CatalogService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class CategoryController extends Controller
{
    public function index(CatalogService $catalog): AnonymousResourceCollection
    {
        return CategoryResource::collection($catalog->listCategories());
    }
}
