<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class CatalogApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_categories_lists_alphabetically_with_only_active_product_counts(): void
    {
        $shoes = Category::create(['name' => 'Shoes', 'slug' => 'shoes']);
        $accessories = Category::create([
            'name' => 'Accessories',
            'slug' => 'accessories',
        ]);
        $hoodies = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);

        Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Active Hoodie 1',
            'slug' => 'active-hoodie-1',
            'price_cents' => 4500,
            'stock_quantity' => 5,
            'is_active' => true,
        ]);
        Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Active Hoodie 2',
            'slug' => 'active-hoodie-2',
            'price_cents' => 5000,
            'stock_quantity' => 3,
            'is_active' => true,
        ]);
        Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Draft Hoodie',
            'slug' => 'draft-hoodie',
            'price_cents' => 6000,
            'stock_quantity' => 1,
            'is_active' => false,
        ]);

        $this
            ->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.id', $accessories->id)
            ->assertJsonPath('data.0.products_count', 0)
            ->assertJsonPath('data.1.id', $hoodies->id)
            ->assertJsonPath('data.1.products_count', 2)
            ->assertJsonPath('data.2.id', $shoes->id)
            ->assertJsonPath('data.2.products_count', 0);
    }
}
