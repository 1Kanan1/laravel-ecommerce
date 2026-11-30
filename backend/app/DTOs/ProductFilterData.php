<?php

declare(strict_types=1);

namespace App\DTOs;

final readonly class ProductFilterData
{
    public function __construct(
        public ?string $categorySlug = null,
        public ?string $search = null,
        public int $perPage = 12,
    ) {}
}
