<?php

declare(strict_types=1);

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\HealthController;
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
