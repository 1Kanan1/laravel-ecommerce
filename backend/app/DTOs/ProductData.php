<?php

declare(strict_types=1);

namespace App\DTOs;

final readonly class ProductData
{
    public function __construct(
        public int $categoryId,
        public string $name,
        public string $slug,
        public int $priceCents,
        public int $stockQuantity,
        public ?string $description = null,
        public ?string $imageUrl = null,
        public bool $isActive = true,
    ) {}
}
