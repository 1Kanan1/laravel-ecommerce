<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@shop.test'],
            ['name' => 'Admin', 'password' => 'password'],
        );
        $admin->role = UserRole::Admin;
        $admin->save();

        User::firstOrCreate(
            ['email' => 'user@shop.test'],
            ['name' => 'Demo User', 'password' => 'password'],
        );

        $hoodies = Category::firstOrCreate(
            ['slug' => 'hoodies'],
            ['name' => 'Hoodies'],
        );

        $shoes = Category::firstOrCreate(
            ['slug' => 'shoes'],
            ['name' => 'Shoes'],
        );

        $accessories = Category::firstOrCreate(
            ['slug' => 'accessories'],
            ['name' => 'Accessories'],
        );

        $products = [
            [
                'category_id' => $hoodies->id,
                'name' => 'Cotton Hoodie (Northloom)',
                'slug' => 'cotton-hoodie',
                'description' => 'Heavyweight 420gsm combed cotton hoodie.',
                'price_cents' => 4900,
                'stock_quantity' => 15,
            ],
            [
                'category_id' => $hoodies->id,
                'name' => 'Cotton Hoodie (Fieldwork)',
                'slug' => 'cotton-hoodie',
                'description' => 'Relaxed-fit organic cotton pullover hoodie.',
                'price_cents' => 5400,
                'stock_quantity' => 8,
            ],
            [
                'category_id' => $shoes->id,
                'name' => 'Canvas Low Sneaker',
                'slug' => 'canvas-low-sneaker',
                'description' => 'Vulcanized rubber sole everyday sneaker.',
                'price_cents' => 7500,
                'stock_quantity' => 20,
            ],
            [
                'category_id' => $shoes->id,
                'name' => 'Trail Runner Pro',
                'slug' => 'trail-runner-pro',
                'description' => 'Grippy lugged outsole built for wet trails.',
                'price_cents' => 12_900,
                'stock_quantity' => 6,
            ],
            [
                'category_id' => $accessories->id,
                'name' => 'Merino Beanie',
                'slug' => 'merino-beanie',
                'description' => 'Fine-knit merino wool watch cap.',
                'price_cents' => 2800,
                'stock_quantity' => 30,
            ],
            [
                'category_id' => $accessories->id,
                'name' => 'Waxed Canvas Tote',
                'slug' => 'waxed-canvas-tote',
                'description' => 'Water-resistant daily carryall with inner pocket.',
                'price_cents' => 6200,
                'stock_quantity' => 12,
            ],
        ];

        foreach ($products as $data) {
            Product::firstOrCreate(
                [
                    'category_id' => $data['category_id'],
                    'name' => $data['name'],
                ],
                $data,
            );
        }
    }
}
