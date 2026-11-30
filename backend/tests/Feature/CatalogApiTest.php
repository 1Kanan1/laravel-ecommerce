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

    public function test_products_lists_only_active_products_with_category_and_pagination(): void
    {
        $hoodies = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);

        Product::create([
            'category_id' => $hoodies->id,
            'name' => 'First Hoodie',
            'slug' => 'first-hoodie',
            'price_cents' => 4500,
            'stock_quantity' => 10,
            'is_active' => true,
        ]);
        $second = Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Second Hoodie',
            'slug' => 'second-hoodie',
            'price_cents' => 5500,
            'stock_quantity' => 4,
            'is_active' => true,
        ]);
        Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Hidden Draft',
            'slug' => 'hidden-draft',
            'price_cents' => 9900,
            'stock_quantity' => 1,
            'is_active' => false,
        ]);

        $this
            ->getJson('/api/products?per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('data.0.id', $second->id)
            ->assertJsonPath('data.0.url_slug', "{$second->id}--second-hoodie")
            ->assertJsonPath('data.0.category.slug', 'hoodies');
    }

    public function test_products_filters_by_category_and_case_insensitive_search(): void
    {
        $hoodies = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);
        $shoes = Category::create(['name' => 'Shoes', 'slug' => 'shoes']);

        $cottonHoodie = Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Cotton Hoodie (Northloom)',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4900,
            'stock_quantity' => 10,
        ]);
        Product::create([
            'category_id' => $shoes->id,
            'name' => 'Cotton Canvas Sneaker',
            'slug' => 'cotton-canvas-sneaker',
            'price_cents' => 7500,
            'stock_quantity' => 10,
        ]);

        $this
            ->getJson('/api/products?category=hoodies')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $cottonHoodie->id);

        $this
            ->getJson('/api/products?search=COTTON')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this
            ->getJson('/api/products?category=hoodies&search=north')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $cottonHoodie->id);
    }

    public function test_products_validates_per_page_bounds(): void
    {
        $this
            ->getJson('/api/products?per_page=999')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page']);
    }

    public function test_product_detail_resolves_id_double_hyphen_slug_and_collisions(): void
    {
        $hoodies = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);

        $first = Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Cotton Hoodie (Brand A)',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4900,
            'stock_quantity' => 10,
        ]);
        $second = Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Cotton Hoodie (Brand B)',
            'slug' => 'cotton-hoodie',
            'price_cents' => 5400,
            'stock_quantity' => 8,
        ]);

        $this
            ->getJson("/api/products/{$first->id}--cotton-hoodie")
            ->assertOk()
            ->assertJsonPath('data.id', $first->id)
            ->assertJsonPath('data.name', 'Cotton Hoodie (Brand A)')
            ->assertJsonPath('data.category.slug', 'hoodies');

        $this
            ->getJson("/api/products/{$second->id}--cotton-hoodie")
            ->assertOk()
            ->assertJsonPath('data.id', $second->id)
            ->assertJsonPath('data.name', 'Cotton Hoodie (Brand B)');

        $this
            ->getJson("/api/products/{$first->id}--outdated-slug")
            ->assertOk()
            ->assertJsonPath('data.id', $first->id)
            ->assertJsonPath('data.url_slug', "{$first->id}--cotton-hoodie");
    }

    public function test_product_detail_returns_404_for_inactive_missing_or_malformed_slug(): void
    {
        $hoodies = Category::create(['name' => 'Hoodies', 'slug' => 'hoodies']);

        $inactive = Product::create([
            'category_id' => $hoodies->id,
            'name' => 'Unpublished Hoodie',
            'slug' => 'unpublished-hoodie',
            'price_cents' => 4900,
            'stock_quantity' => 5,
            'is_active' => false,
        ]);

        $this->getJson(
            "/api/products/{$inactive->id}--unpublished-hoodie",
        )->assertNotFound();
        $this->getJson('/api/products/99999--missing')->assertNotFound();
        $this->getJson('/api/products/cotton-hoodie')->assertNotFound();
        $this->getJson('/api/products/abc--cotton-hoodie')->assertNotFound();
    }
}
