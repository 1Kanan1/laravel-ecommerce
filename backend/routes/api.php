<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);
Route::get('/categories', [CategoryController::class, 'index']);

Route::prefix('auth')
    ->controller(AuthController::class)
    ->group(static function (): void {
        Route::middleware('web')->group(static function (): void {
            Route::post('/register', 'register');
            Route::post('/login', 'login');
            Route::post('/logout', 'logout')->middleware('auth:sanctum');
        });

        Route::get('/me', 'me')->middleware('auth:sanctum');
    });

Route::prefix('products')
    ->controller(ProductController::class)
    ->group(static function (): void {
        Route::get('/', 'index');
        Route::get('/{productSlug}', 'show');
    });

Route::prefix('cart')
    ->middleware('auth:sanctum')
    ->controller(CartController::class)
    ->group(static function (): void {
        Route::get('/', 'show');
        Route::post('/items', 'addItem');
        Route::patch('/items/{cartItem}', 'updateItem');
        Route::delete('/items/{cartItem}', 'removeItem');
    });

Route::prefix('orders')
    ->middleware('auth:sanctum')
    ->controller(OrderController::class)
    ->group(static function (): void {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::get('/{order}', 'show');
    });

Route::prefix('admin')
    ->middleware(['auth:sanctum', 'admin'])
    ->group(static function (): void {
        Route::prefix('categories')
            ->controller(AdminCategoryController::class)
            ->group(static function (): void {
                Route::post('/', 'store');
                Route::put('/{category}', 'update');
                Route::delete('/{category}', 'destroy');
            });

        Route::prefix('products')
            ->controller(AdminProductController::class)
            ->group(static function (): void {
                Route::get('/', 'index');
                Route::post('/', 'store');
                Route::put('/{product}', 'update');
                Route::delete('/{product}', 'destroy');
            });
    });
