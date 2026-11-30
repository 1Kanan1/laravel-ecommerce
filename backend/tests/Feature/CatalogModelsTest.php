<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_category_product_relationship(): void
    {
        $category = Category::create([
            'name' => 'Hoodies',
            'slug' => 'hoodies',
        ]);

        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4500,
            'stock_quantity' => 10,
        ]);

        static::assertTrue($product->category->is($category));
        static::assertCount(1, $category->products);
        static::assertSame(
            "{$product->id}--cotton-hoodie",
            $product->urlSlug(),
        );
    }

    public function test_two_same_slugs_can_be_created(): void
    {
        $category = Category::create([
            'name' => 'Hoodies',
            'slug' => 'hoodies',
        ]);

        $first = Product::create([
            'category_id' => $category->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4500,
            'stock_quantity' => 10,
        ]);

        $second = Product::create([
            'category_id' => $category->id,
            'name' => 'Cotton Hoodie',
            'slug' => 'cotton-hoodie',
            'price_cents' => 4500,
            'stock_quantity' => 10,
        ]);

        static::assertNotSame($first->id, $second->id);
        static::assertNotSame($first->urlSlug(), $second->urlSlug());
        static::assertSame(2, Product::count());
        static::assertTrue($first->isNot($second));
    }

    public function test_unique_category_name(): void
    {
        $first = Category::create([
            'name' => 'Shoes',
            'slug' => 'shoes-1',
        ]);

        $this->expectException(UniqueConstraintViolationException::class);

        $second = Category::create([
            'name' => 'shoes',
            'slug' => 'shoes-2',
        ]);
    }
}
